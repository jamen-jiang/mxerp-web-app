declare namespace System {
  interface AppResponse extends Base.Response {
    level?: string | null;
    parentId?: number | null;
    type?: string | null;
    name?: string | null;
    path?: string | null;
    component?: string | null;
    redirect?: string | null;
    license?: string | null;
    remark?: string | null;
    meta: MetaResponse;
  }
  interface MetaResponse {
    title?: string | null;
    i18nKey?: string | null;
    icon?: string | null;
    isKeepAlive?: boolean;
    fixedIndexInTab?: number;
    isMultiTab?: boolean;
    isHide?: boolean;
    sort?: number | null;
    keepAlive?: boolean;
    multiTab?: boolean;
    hideInMenu?: boolean;
    order?: number | null;
  }
  interface CurrentUserPermissionResponse {
    apps: Array<AppResponse>;
    licenses: Array<string>;
  }
  interface AppTreeResponse extends Omit<AppResponse, 'id' | 'parentId'>, Base.Tree<AppTreeResponse> {}

  interface UserRequest extends Base.PageRequest {
    companyId: number | null;
    departmentId: number | null;
    postId: number | null;
    rankId: number;
    name: string | null;
    userName: string | null;
    email: string | null;
  }
  interface UserResponse extends Base.Response {
    name?: string | null;
    userName?: string | null;
    email?: string | null;
    password?: string | null;
    remark?: string | null;
    companyIds?: Array<number> | null;
    departmentIds?: Array<number> | null;
    postIds?: Array<number> | null;
    roleIds?: Array<number> | null;
    posts?: Array<PostResponse> | null;
    roles?: Array<RoleResponse> | null;
  }
  interface RoleRequest extends Base.PageRequest {
    name: string | null;
  }
  interface RoleResponse extends Base.Response {
    name?: string | null;
    disabled: boolean;
    remark?: string | null;
  }
  interface DepartmentRequest extends Base.PageRequest {
    parentId?: number | null;
    companyId?: number | null;
  }
  interface DepartmentResponse extends Base.Response {
    level?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    parentId?: number | null;
    parentName?: string | null;
    code?: string | null;
    name?: string | null;
    numberCode?: string | null;
    telephone?: string | null;
    fax?: string | null;
    email?: string | null;
    sort?: number | null;
    address?: string | null;
    remark?: string | null;
    posts?: Array<PostResponse> | null;
    childrenIds?: Array<number> | null;
    disabled?: boolean;
  }
  interface DepartmentTreeResponse extends Omit<DepartmentResponse, 'id' | 'parentId'>, Base.Tree<DepartmentTreeResponse> {}

  interface CacheResponse {
    key?: string | null;
    value?: any | null;
  }
  interface PrivilegeResponse {
    master?: string | null;
    masterValue?: number | null;
    access?: string | null;
    accessValue?: number | null;
    operation?: number | null;
  }
  interface PrivilegeSetRequest {
    id?: number | null;
    master?: string | null;
    appIds?: Array<number>;
  }
  interface SerialNumberRequest extends Base.PageRequest {
    type: string | null;
  }
  interface SerialNumberResponse extends Base.Response {
    type?: string | null;
    number?: number | null;
    prefix?: string | null;
    year?: number | null;
    month?: number | null;
    day?: number | null;
    dateFormat?: string | null;
    pad?: number | null;
    padSymbol?: string | null;
    isSplit?: boolean;
    splitSymbol?: string | null;
    rule?: string | null;
    nextSerialNumber?: string | null;
  }
  interface PostRequest extends Base.PageRequest {
    companyId: number | null;
    departmentId: number | null;
    rankId: number;
    name: string | null;
  }
  interface PostResponse extends Base.Response {
    name?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    rankId?: number | null;
    rankName?: string | null;
    remark?: string | null;
    roleIds?: Array<number> | null;
    roles?: Array<RoleResponse> | null;
  }
  interface RankResponse extends Base.Response {
    level?: string | null;
    parentId?: number | null;
    name?: string | null;
    sort?: number | null;
    remark?: string | null;
  }
  interface RankTreeResponse extends Omit<RankResponse, 'id' | 'parentId'>, Base.Tree<RankTreeResponse> {}
}
