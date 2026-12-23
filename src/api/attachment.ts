import Ky from '@/ky';

/**
 * @description 附件接口
 */
export default class AttachmentApi {
  //上传附件
  static upload = (data: Attachment.AttachmentUploadRequest) => {
    let url = '/Attachment/UploadImage';
    return Ky.upload<Attachment.AttachmentDto>(url, data, { showLoading: true });
  };
  //获取附件列表
  static get = (ids: Array<number>) => {
    let url = '/Attachment/Get';
    let params = { ids };
    return Ky.get<Array<Attachment.AttachmentDto>>(url, { params, showLoading: true });
  };
  //获取对应类型的附件列表
  static getAttachments = (ownerType: string, ownerId?: number | null) => {
    let url = '/Attachment/GetAttachments';
    let params = { ownerType, ownerId };
    return Ky.get<Array<Attachment.AttachmentDto>>(url, { params, showLoading: true });
  };
}
