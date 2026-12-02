declare namespace SignEntry {
  export interface SignInRequest {
    userName: string;
    password: string;
  }
  export interface SignInDto {
    token: string;
    refreshToken: string;
  }
  export interface RefreshTokenRequest {
    refreshToken: string;
  }
}
