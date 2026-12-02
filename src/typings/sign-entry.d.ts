declare namespace SignEntry {
  export interface SignInRequest {
    userName: string;
    password: string;
  }
  export interface SignInResponse {
    token: string;
    refreshToken: string;
  }
  export interface RefreshTokenRequest {
    refreshToken: string;
  }
}
