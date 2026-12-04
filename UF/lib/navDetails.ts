import { MenuItem, ScreenDetail } from "@/app/interfaces/interfaces";

export const navData: MenuItem[] = [
    {
        "menuGroup": "admin",
        "menuGroupLabel": "Admin",
        "screenDetails": [
            {
                "name": "logs",
                "label": "Logs",
                "key": "Logs Screen",
                "restrictedAccessProfile": [],
                "static": true,
                "icon": "https://tdps3api.toruslowcode.com/torus/9.1/resources/icons/document-add-svgrepo-com.svg"
            },
            {
                "name": "user",
                "label": "User",
                "key": "User Screen",
                "restrictedAccessProfile": [],
                "static": true,
                "icon": "https://tdps3api.toruslowcode.com/torus/9.1/resources/icons/user-plus-svgrepo-com.svg"
            }
        ],
        "items": [],
        "icon": "https://tdps3api.toruslowcode.com/torus/9.1/resources/icons/admin-svgrepo-com.svg"
    },
    {
        "menuGroupLabel": "Transactions",
        "screenDetails": [
            {
                "name": "transactions",
                "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionProduct:AFVK:v1",
                "restrictedAccessProfile": ["Operational Manager"],
                "static": false
            }
        ],
        "items": []
    },
    {
        "menuGroupLabel": "NF Transactions",
        "screenDetails": [
            {
                "name": "nf transactions",
                "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:nfTransactionProduct:AFVK:v1",
                "restrictedAccessProfile": ["Template 3", "Operational Manager"],
                "static": false
            }
        ],
        "items": []
    },
    {
        "menuGroupLabel": "Simulator",
        "screenDetails": [
            {
                "name": "simulator",
                "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:ackSimulator:AFVK:v1",
                "restrictedAccessProfile": ["Template 3", "Operational Manager"],
                "static": false
            }
        ],
        "items": []
    },
    {
        "menuGroupLabel": "Dashboard",
        "screenDetails": [
            {
                "name": "dashboard",
                "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:dashboard:AFVK:v1",
                "restrictedAccessProfile": [],
                "static": false
            }
        ],
        "items": []
    },
    {
        "menuGroup": "menu grp 6",
        "menuGroupLabel": "Menu Grp 6",
        "screenDetails": [
            {
                "name": "menu item 6_2",
                "label": "Menu Item 6_2",
                "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:Enquiry:AFVK:v1",
                "restrictedAccessProfile": [],
                "static": false
            }
        ],
        "items": [
            {
                "menuGroup": "menu grp 6_1",
                "menuGroupLabel": "Menu Grp 6_1",
                "screenDetails": [
                    {
                        "name": "menu item 7_1",
                        "label": "Menu Item 7_1",
                        "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:findingfields:AFVK:v1",
                        "restrictedAccessProfile": [],
                        "static": false
                    }
                ],
                "items": []
            }
        ]
    },
    {
        "menuGroup": "menu grp 7",
        "menuGroupLabel": "Menu Grp 7",
        "screenDetails": [
            {
                "name": "menu item 7_1",
                "label": "Menu Item 7_1",
                "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:tranDataView:AFVK:v1",
                "restrictedAccessProfile": [],
                "static": false
            }
        ],
        "items": []
    },
    {
        "menuGroup": "menu grp 8",
        "menuGroupLabel": "Menu Grp 8",
        "screenDetails": [],
        "items": [
            {
                "menuGroup": "menu grp 8_1",
                "menuGroupLabel": "Menu Grp 8_1",
                "screenDetails": [
                    {
                        "name": "menu item 7_2",
                        "label": "Menu Item 7_2",
                        "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:outboundReturnProcess:AFVK:v1",
                        "restrictedAccessProfile": [],
                        "static": false
                    }
                ],
                "items": []
            }
        ]
    }
]

export const findScreenByKey = (
    data: MenuItem[],
    searchKey: string
): ScreenDetail | undefined => {
    for (const menu of data) {
        // Check current level
        const matchedScreen = menu.screenDetails.find(
            (screen) => screen.key === searchKey
        );

        if (matchedScreen) {
            return matchedScreen;
        }

        // Check nested menu items
        if (menu.items?.length) {
            const result = findScreenByKey(menu.items, searchKey);

            if (result) {
                return result;
            }
        }
    }

    return undefined;
};

export const findScreenByname = (
    data: MenuItem[],
    searchname: string
): ScreenDetail | undefined => {
    for (const menu of data) {
        // Check current level
        const matchedScreen = menu.screenDetails.find(
            (screen) => screen.name === searchname
        );

        if (matchedScreen) {
            return matchedScreen;
        }

        // Check nested menu items
        if (menu.items?.length) {
            const result = findScreenByKey(menu.items, searchname);

            if (result) {
                return result;
            }
        }
    }

    return undefined;
};