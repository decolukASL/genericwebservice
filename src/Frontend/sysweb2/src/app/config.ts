import { LogLevel } from '@/app/utils/logger/Logger';

const isMockApi = process.env.NEXT_PUBLIC_IS_MOCK_API === 'true' ? true : false

export interface Config {
  appName: string;
  appVersion: string;
  serverUrl: string;
  isMockApi: boolean;
  auth: {
    ignore: boolean;
  }
  logLevel: keyof typeof LogLevel;
  timezone: string;

  storage: {
    local: {
      ACCESS_TOKEN: string;
      COLOR_THEME: string;
    },
    session: {
      USER_INFO: string;
      CLO_CODE: string;
    }
  }
}

export const CONFIG: Config = {
  appName: "SYSWEB",
  appVersion: "2.0.0",
  serverUrl: "",
  isMockApi: isMockApi,
  auth: {
    ignore: false
  },
  logLevel: (process.env.NEXT_PUBLIC_LOG_LEVEL as keyof typeof LogLevel) ?? LogLevel.ALL,
  timezone: "Asia/Hong_Kong",

  storage: {
    local: {
      ACCESS_TOKEN: '__access_token__',
      COLOR_THEME: '__color_scheme__',
    },
    session: {
      USER_INFO: '__user_info__',
      CLO_CODE: '__clo_code__',
    }
  }
};
