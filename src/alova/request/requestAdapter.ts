import { AdapterCreateOptions, axiosRequestAdapter } from '@alova/adapter-axios';
import { CustomRequestAdapter } from './type';

/**
 * axios request adapter
 */
export const customRequestAdapter = (options?: AdapterCreateOptions): CustomRequestAdapter => {
  return axiosRequestAdapter(options);
};
