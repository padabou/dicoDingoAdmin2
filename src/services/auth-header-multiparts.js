import AuthService from "./auth.service";

export default function authHeaderMultiPart() {
  const user = AuthService.getCurrentUser();

  if (user?.accessToken) {
    return {
      Authorization: `Bearer ${user.accessToken}`,
      "Content-Type": "multipart/form-data"
    };
  }
  return {};
}
