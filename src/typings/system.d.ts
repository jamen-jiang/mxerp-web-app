declare namespace System {
  interface AppDto extends Base.AuditedEntityDto {
    level?: string | null;
    parentId?: number | null;
    type?: string | null;
    name?: string | null;
    path?: string | null;
    component?: string | null;
    redirect?: string | null;
    license?: string | null;
    remark?: string | null;
    meta: MetaDto;
  }
  interface MetaDto {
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
  interface CurrentUserPermissionDto {
    apps: Array<AppDto>;
    licenses: Array<string>;
  }
  interface AppTreeDto extends Omit<AppDto, 'id' | 'parentId'>, Base.Tree<AppTreeDto> {}

  interface UserRequest extends Base.PagedResultRequestDto {
    companyId: number | null;
    departmentId: number | null;
    postId: number | null;
    rankId: number;
    name: string | null;
    userName: string | null;
    email: string | null;
  }
  interface UserDto extends Base.AuditedEntityDto {
    name?: string | null;
    userName?: string | null;
    email?: string | null;
    password?: string | null;
    remark?: string | null;
    companyIds?: Array<number> | null;
    departmentIds?: Array<number> | null;
    postIds?: Array<number> | null;
    roleIds?: Array<number> | null;
    posts?: Array<PostDto> | null;
    roles?: Array<RoleDto> | null;
  }
  interface RoleRequest extends Base.PagedResultRequestDto {
    name: string | null;
  }
  interface RoleDto extends Base.AuditedEntityDto {
    name?: string | null;
    disabled: boolean;
    remark?: string | null;
  }
  interface DepartmentRequest extends Base.PagedResultRequestDto {
    parentId?: number | null;
    companyId?: number | null;
  }
  interface DepartmentDto extends Base.AuditedEntityDto {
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
    posts?: Array<PostDto> | null;
    childrenIds?: Array<number> | null;
    disabled?: boolean;
  }
  interface DepartmentTreeDto extends Omit<DepartmentDto, 'id' | 'parentId'>, Base.Tree<DepartmentTreeDto> {}

  interface CacheDto {
    key?: string | null;
    value?: any | null;
  }
  interface PrivilegeDto {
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
  interface SerialNumberRequest extends Base.PagedResultRequestDto {
    type: string | null;
  }
  interface SerialNumberDto extends Base.AuditedEntityDto {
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
  interface PostRequest extends Base.PagedResultRequestDto {
    companyId: number | null;
    departmentId: number | null;
    rankId: number;
    name: string | null;
  }
  interface PostDto extends Base.AuditedEntityDto {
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
    roles?: Array<RoleDto> | null;
  }
  interface RankDto extends Base.AuditedEntityDto {
    level?: string | null;
    parentId?: number | null;
    name?: string | null;
    sort?: number | null;
    remark?: string | null;
  }
  interface RankTreeDto extends Omit<RankDto, 'id' | 'parentId'>, Base.Tree<RankTreeDto> {}
}
