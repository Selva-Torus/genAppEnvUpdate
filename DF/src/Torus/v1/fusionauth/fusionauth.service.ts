import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { EnvData } from 'src/envData/envData.service';
import { UfService } from '../uf/uf.service';
import { RedisService } from 'src/redisService';
import { JwtServices } from 'src/jwt.services';

const client = process.env.CLIENTCODE;
const tenant = process.env.TENANT;
const ag = process.env.APPGROUPCODE;
const app = process.env.APPCODE;

@Injectable()
export class FusionAuthService {
  constructor(
    private readonly envData: EnvData,
    private readonly ufService: UfService,
    private readonly redisService: RedisService,
    private readonly jwtService: JwtServices,
  ) {}

  private async fa(
    path: string,
    method: 'GET' | 'POST',
    tenantId: string,
    body?: unknown,
  ) {
    const fusionAuthBaseUrl = this.envData.getFusionAuthBaseUrl();
    const fusionAuthApiKey = this.envData.getFusionAuthApiKey();
    const res = await fetch(`${fusionAuthBaseUrl}${path}`, {
      method,
      headers: {
        Authorization: fusionAuthApiKey,
        'X-FusionAuth-TenantId': tenantId,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    return { status: res.status, ok: res.ok, data };
  }

  async sendOtp(phoneNumber: string) {
    const fusionAuthDetails = await this.ufService.getFusionAuthCredentials(
      undefined,
      true,
    );
    // 1. find user by loginId
    let userId: string;
    const found = await this.fa(
      `/api/user?loginId=${encodeURIComponent(phoneNumber)}`,
      'GET',
      fusionAuthDetails.tenantUniqueId,
    );

    if (found.ok) {
      userId = found.data.user.id;
    } else if (found.status === 404) {
      // 2. create user
      const created = await this.fa(
        '/api/user',
        'POST',
        fusionAuthDetails.tenantUniqueId,
        {
          user: {
            username: phoneNumber,
            mobilePhone: phoneNumber,
            phoneNumber: phoneNumber,
            tenantId: fusionAuthDetails.tenantUniqueId,
          },
          sendSetPasswordEmail: false,
          skipVerification: true,
        },
      );
      if (!created.ok)
        throw new InternalServerErrorException('User creation failed');
      userId = created.data.user.id;
    } else {
      throw new InternalServerErrorException('User lookup failed');
    }

    // 3. register to application (400 usually means already registered)
    const reg = await this.fa(
      `/api/user/registration/${userId}`,
      'POST',
      fusionAuthDetails.tenantUniqueId,
      {
        registration: {
          applicationId: fusionAuthDetails.applicationId,
          data: {
            tenant: tenant,
            ag: ag,
            app: app,
            client: client,
            tenantId: tenant,
            userCode: '',
          },
        },
      },
    );
    if (!reg.ok && reg.status !== 400) {
      throw new InternalServerErrorException('Registration failed');
    }

    // 4. start passwordless
    const start = await this.fa(
      '/api/passwordless/start',
      'POST',
      fusionAuthDetails.tenantUniqueId,
      {
        applicationId: fusionAuthDetails.applicationId,
        loginId: phoneNumber,
        loginIdTypes: ['phoneNumber'],
      },
    );
    if (!start.ok)
      throw new InternalServerErrorException('Could not start OTP');

    // 5. ask FusionAuth to deliver it
    const send = await this.fa(
      '/api/passwordless/send',
      'POST',
      fusionAuthDetails.tenantUniqueId,
      {
        code: start.data.code,
      },
    );
    if (!send.ok) throw new InternalServerErrorException('Could not send OTP');

    await this.redisService.set(
      `${tenant}_${ag}_${app}_fa_pwless:${phoneNumber}`,
      JSON.stringify({ code: start.data.code, otp: start.data.oneTimeCode }),
    );

    return { message: 'OTP sent' }; // never return start.data.code
  }

  async verifyOtp(phoneNumber: string, otp: string, access_profile?: string[]) {
    const fusionAuthDetails = await this.ufService.getFusionAuthCredentials(
      undefined,
      true,
    );
    const raw = await this.redisService.get(
      `${tenant}_${ag}_${app}_fa_pwless:${phoneNumber}`,
    );
    if (!raw) throw new UnauthorizedException('Invalid or expired OTP');
    const { code } = JSON.parse(raw);
    const res = await this.fa(
      '/api/passwordless/login',
      'POST',
      fusionAuthDetails.tenantUniqueId,
      { code, oneTimeCode: otp },
    );
    if (!res.ok) throw new UnauthorizedException('Invalid or expired OTP');
    await this.redisService.del(
      `${tenant}_${ag}_${app}_fa_pwless:${phoneNumber}`,
    );

    const { token, refreshToken, user } = res.data;
    await this.createUserInAuthTables(
      user,
      token,
      refreshToken,
      access_profile,
    ); // create user in auth tables if not exists
    return { token, refreshToken, user };
  }

  async createUserInAuthTables(
    user: any,
    token: string,
    refreshToken: string,
    access_profile?: string[],
  ) {
    try {
      const schemaName = new URL(process.env.PG_URL).searchParams.get('schema');
      const userExistQuery = `select org_tu_id from ${schemaName}.tam_tenant_user where user_unique_id = $1 and tenant_code = $2`;
      const userExistResult = await this.ufService.query(userExistQuery, [
        user.id,
        tenant,
      ]);
      let org_tu_id = '';
      if (!userExistResult.length) {
        const user_data = {
          user_unique_id: user.id,
          email: '',
          password: '',
          first_name: '',
          last_name: '',
          login_id: user.username,
          user_code: '',
          status: 'active',
          tenant_code: tenant,
          trs_created_by: user.username,
          trs_tenant_id: tenant,
        };
        const createUserResult = await this.ufService.insertIntoTable(
          'tam_tenant_user',
          user_data,
        );
        org_tu_id = createUserResult.data[0]?.org_tu_id;
      } else {
        org_tu_id = userExistResult?.[0]?.org_tu_id;
      }
      const userExistInAppTableQuery = `select org_au_id from ${schemaName}.tam_app_user where org_tu_id = $1 and tenant_code = $2 and ag_code =$3 and app_code = $4`;
      const userExistInAppTableResult = await this.ufService.query(
        userExistInAppTableQuery,
        [org_tu_id, tenant, ag, app],
      );

      //appUser and session creation

      let createAppUserResult;
      const decoded = await this.jwtService.verifyToken(token);
      const sessionListCacheKey = `CK:TGA:FNGK:SETUP:FNK:SF:CATK:${tenant}:AFGK:${ag}:AFK:${app}:AFVK:v1:session`;

      const ap = access_profile?.length ? access_profile : [];
      const app_user_data = {
        user_unique_id: user.id,
        no_of_products_service: '',
        access_profile: ap,
        is_app_admin: false,
        last_active: '',
        access_expires: '',
        tenant_code: tenant,
        ag_code: ag,
        app_code: app,
        org_tu_id: org_tu_id,
        trs_created_by: user.username,
        trs_tenant_id: tenant,
      };
      if (!userExistInAppTableResult.length) {
        createAppUserResult = await this.ufService.insertIntoTable(
          'tam_app_user',
          app_user_data,
        );
      } else {
        app_user_data['org_au_id'] = userExistInAppTableResult?.[0]?.org_au_id;
        createAppUserResult = await this.ufService.updateTable(
          'tam_app_user',
          app_user_data,
          'org_au_id',
        );
      }

      await this.ufService.addSession(
        {
          accessToken: token,
          sid: decoded.sid,
          refreshToken,
          refreshTokenId: decoded.sid,
          createdOn: new Date().toISOString(),
        },
        sessionListCacheKey,
      );

      return createAppUserResult;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Could not create user in auth tables',
      );
    }
  }

  async createOrUpdateUser(payload: any, token: string) {
    try {
      if (!token) {
        throw new UnauthorizedException('Authorization token is missing');
      }
      const decoded = await this.jwtService.verifyToken(token);

      if (!decoded) {
        throw new UnauthorizedException('Invalid access token');
      }

      const schemaName = new URL(process.env.PG_URL).searchParams.get('schema');
      const userExistQuery = `select org_tu_id from ${schemaName}.tam_tenant_user where user_unique_id = $1 and tenant_code = $2`;
      const userExistResult = await this.ufService.query(userExistQuery, [
        decoded.sub,
        tenant,
      ]);

      if (!userExistResult.length) {
        throw new UnauthorizedException('User not found');
      }

      const updatedTenantUser = await this.ufService.updateTable(
        'tam_tenant_user',
        {
          user_additional_details: JSON.stringify(payload),
          first_name: payload.first_name,
          last_name: payload.last_name,
          user_unique_id: decoded.sub,
        },
        'user_unique_id',
      );

      return 'User updated successfully';
    } catch (error: any) {
      if (error instanceof HttpException) {
        throw error;
      }
      console.error('createOrUpdateUser Error:', error);

      throw new InternalServerErrorException(
        error.message || 'Failed to update user details',
      );
    }
  }

  async saveTPIN(pin: string, token: string) {
    try {
      if (!token) {
        throw new UnauthorizedException('Authorization token is missing');
      }
      const decoded = await this.jwtService.verifyToken(token);

      if (!decoded) {
        throw new UnauthorizedException('Invalid access token');
      }

      const schemaName = new URL(process.env.PG_URL).searchParams.get('schema');
      const userExistQuery = `select user_additional_details from ${schemaName}.tam_tenant_user where user_unique_id = $1 and tenant_code = $2`;
      const userExistResult = await this.ufService.query(userExistQuery, [
        decoded.sub,
        tenant,
      ]);

      if (!userExistResult.length) {
        throw new UnauthorizedException('User not found');
      }

      const updatedTenantUser = await this.ufService.updateTable(
        'tam_tenant_user',
        {
          user_additional_details: JSON.stringify({
            ...userExistResult[0]?.user_additional_details,
            pin: this.ufService.hashPassword(pin),
          }),
          user_unique_id: decoded.sub,
        },
        'user_unique_id',
      );

      return 'User updated successfully';
    } catch (error: any) {
      if (error instanceof HttpException) {
        throw error;
      }
      console.error('saveTPIN Error:', error);

      throw new InternalServerErrorException(
        error.message || 'Failed to save TPIN',
      );
    }
  }

  async verifyTPIN(pin: string, token: string) {
    try {
      if (!token) {
        throw new UnauthorizedException('Authorization token is missing');
      }
      const decoded = await this.jwtService.verifyToken(token);

      if (!decoded) {
        throw new UnauthorizedException('Invalid access token');
      }

      const schemaName = new URL(process.env.PG_URL).searchParams.get('schema');
      const userExistQuery = `select user_additional_details from ${schemaName}.tam_tenant_user where user_unique_id = $1 and tenant_code = $2`;
      const userExistResult = await this.ufService.query(userExistQuery, [
        decoded.sub,
        tenant,
      ]);

      if (!userExistResult.length) {
        throw new UnauthorizedException('User not found');
      }

      const { pin: storedPin } = userExistResult[0]?.user_additional_details;

      if (storedPin) {
        const result = this.ufService.comparePasswords(pin, storedPin);
        return { result };
      } else {
        throw new UnauthorizedException('Pin not found');
      }
    } catch (error: any) {
      if (error instanceof HttpException) {
        throw error;
      }
      console.error('verifyTPIN Error:', error);

      throw new InternalServerErrorException(
        error.message || 'Failed to verify TPIN',
      );
    }
  }
}
