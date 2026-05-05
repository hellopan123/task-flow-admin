import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    username?: string;
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  }

  export interface RefreshTokenResult {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  }
  export interface UserInfo {
    id: number;
    username: string;
    nickname: string;
    avatar?: string;
    email?: string;
    phone?: string;
    gender: number;
    status: number;
    is_super: number;
    last_login_ip?: string;
    last_login_time?: string;
    remark?: string;
    create_time: string;
    update_time: string;
  }
}

/**
 * 登录
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return requestClient.post<AuthApi.LoginResult>('/auth/login', data);
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi(refreshToken: null | string) {
  return baseRequestClient.post<AuthApi.RefreshTokenResult>(
    '/auth/refresh_token',
    {
      refresh_token: refreshToken,
    },
    {
      withCredentials: true,
    },
  );
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return baseRequestClient.post('/auth/logout', {
    withCredentials: true,
  });
}

/**
 * 获取用户信息
 */
export async function userInfoApi() {
  return requestClient.get('/user_info');
}
