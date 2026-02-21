/**
 * 该文件可自行根据业务逻辑进行调整
 */
import type { InternalAxiosRequestConfig, RequestClientOptions } from '@vben/request';

import { useAppConfig } from '@vben/hooks';
import { preferences } from '@vben/preferences';
import {
  authenticateResponseInterceptor,
  defaultResponseInterceptor,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@vben/request';
import { useAccessStore } from '@vben/stores';

import { message } from 'ant-design-vue';

import { useAuthStore } from '#/store';

import { refreshTokenApi } from './core';
import { encrypt,formatToken } from '#/utils';

const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);


/**
 * Axios请求拦截器 - 请求发送前的安全处理与参数补充
 *
 * 该函数是一个请求拦截器，在所有HTTP请求发送前执行，主要完成以下任务：
 * 1. 生成请求签名，确保请求的安全性和完整性
 * 2. 添加必要的请求头信息，包括时间戳、随机数、签名等
 * 3. 为POST请求生成唯一请求标识
 * 4. 验证请求数据格式（开发环境下）
 *
 * @param config - Axios请求配置对象，包含请求的所有信息
 * @returns 处理后的请求配置对象，将被发送到服务器
 */
async function baseRequestFulfilled(config: InternalAxiosRequestConfig<any>) {
  // console.log(config, 'config', config.url);
  const accessStore = useAccessStore();
  const now = Date.now();
  const nonce = encrypt.generateNonce();
  const signature = encrypt.generate(
    { ...(config.method === 'get' ? config.params : config.data) },
    import.meta.env.VITE_APP_ENCRYPT_SECURE_KEY,
    {
      urlEncode: true,
      timestamp: String(now),
      nonce,
    },
  );

  // 构建Header头信息
  const headerData = {
    sign: signature,
    timestamp: String(now),
    nonce,
    key: await encrypt.hash(
      { ...config.data, url: config.url, token: accessStore.accessToken },
      import.meta.env.VITE_APP_ENCRYPT_SECURE_KEY,
    ),
  };
  // 构建最终请求数据（Body）
  // const finalRequestData = {
  //   ...(config.data || config.params),
  //   timestamp: headerData.timestamp,
  //   nonce: headerData.nonce,
  // };

  // console.log('签名生成成功:', headerData);

  if (!config.url?.includes('/common/captcha')) {
    config.headers.timestamp = headerData.timestamp;
    config.headers.nonce = headerData.nonce;
    config.headers.sign = signature;
  }
  if (config.method === 'post') {
    config.headers['Request-Id'] = headerData.key;
  }
  config.headers['App-Id'] = preferences.app.appId;
  config.headers['Think-Lang'] = preferences.app.locale;
  config.headers['Api-Version'] = preferences.app.version;
  config.headers['Device-Id'] = localStorage.getItem('visitorId') || '';
  config.headers.Authorization = formatToken(accessStore.accessToken);

  // 生产环境跳过校验
  // if (import.meta.env.DEV) {
  //   // 校验响应数据是否符合下划线命名规范
  //   validateSnakeCaseKeys(config.data);
  // }
  return config;
}


function createRequestClient(baseURL: string, options?: RequestClientOptions) {
  const client = new RequestClient({
    ...options,
    baseURL,
  });

  /**
   * 重新认证逻辑
   */
  async function doReAuthenticate() {
    console.warn('Access token or refresh token is invalid or expired. ');
    const accessStore = useAccessStore();
    const authStore = useAuthStore();
    accessStore.setAccessToken(null);
    accessStore.setTokenExpiresIn(0);
    if (
      preferences.app.loginExpiredMode === 'modal' &&
      accessStore.isAccessChecked
    ) {
      accessStore.setLoginExpired(true);
    } else {
      await authStore.logout();
    }
  }

  /**
   * 刷新token逻辑
   */
  async function doRefreshToken() {
    
    const accessStore = useAccessStore();
    const resp = await refreshTokenApi(accessStore.refreshToken);
    accessStore.setAccessToken(resp.access_token);
    accessStore.setRefreshToken(resp.refresh_token);
    accessStore.setTokenExpiresIn(resp.expires_in);
    return resp.access_token;
  }



  // 请求头处理
  client.addRequestInterceptor({
    fulfilled: baseRequestFulfilled
  });

  // 处理返回的响应数据格式
  client.addResponseInterceptor(
    defaultResponseInterceptor({
      codeField: 'code',
      dataField: 'data',
      successCode: 0,
    }),
  );

  // token过期的处理
  client.addResponseInterceptor(
    authenticateResponseInterceptor({
      client,
      doReAuthenticate,
      doRefreshToken,
      enableRefreshToken: preferences.app.enableRefreshToken,
      formatToken,
    }),
  );

  // 通用的错误处理,如果没有进入上面的错误处理逻辑，就会进入这里
  client.addResponseInterceptor(
    errorMessageResponseInterceptor((msg: string, error) => {
      // 这里可以根据业务进行定制,你可以拿到 error 内的信息进行定制化处理，根据不同的 code 做不同的提示，而不是直接使用 message.error 提示 msg
      // 当前mock接口返回的错误字段是 error 或者 message
      const responseData = error?.response?.data ?? {};
      const errorMessage = responseData?.error ?? responseData?.msg ?? '';
      // 如果没有错误信息，则会根据状态码进行提示
      message.error(errorMessage || msg);
    }),
  );

  return client;
}

export const requestClient = createRequestClient(apiURL, {
  responseReturn: 'data',
});

function createBaseRequestClient(
  baseURL: string,
  options?: RequestClientOptions,
) {
  const client = new RequestClient({
    ...options,
    baseURL,
  });
  client.addRequestInterceptor({
    fulfilled: baseRequestFulfilled,
  });
  client.addResponseInterceptor(
    defaultResponseInterceptor({
      codeField: 'code',
      dataField: 'data',
      successCode: 0,
    }),
  );
  return client;
}
export const baseRequestClient = createBaseRequestClient(apiURL, {
  responseReturn: 'data',
});
