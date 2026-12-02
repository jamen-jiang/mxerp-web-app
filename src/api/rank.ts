import Alova from '@/alova';
import { toTree } from '@/utils/array';

/**
 * @description 职级接口
 */
export default class RankApi {
  static getBasicRanks = async () => {
    let url = '/Rank/GetBasicRanks';
    return Alova.Get<Array<System.RankDto>>(url);
  };
  //职级窗体
  static query = async () => {
    let url = '/Rank/Query';
    return await Alova.Get<Array<System.AppDto>>(url, { showLoading: true });
  };
  //职级详情
  static detail = async (id: Number) => {
    let url = '/Rank/Detail';
    let params = { id: id };
    return Alova.Get<System.RankDto>(url, { params, showLoading: true });
  };
  //职级添加
  static add = async (data: System.RankDto) => {
    let url = '/Rank/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //职级修改
  static modify = async (data: System.RankDto) => {
    let url = '/Rank/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //职级删除
  static remove = (id: Number) => {
    let url = '/Rank/Remove';
    let params = { id: id };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
