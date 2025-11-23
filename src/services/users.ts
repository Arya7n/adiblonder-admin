import { ApiHandler, type RequestMethod } from "../lib/ApiHandler"
export const getAllUsers = async ({ url = "/admin/users", method = "GET", page = 1, limit=10, search ="", chatSidebar = false})=>{
   try{
    const payload = {
        method : method as RequestMethod,
        url : url,
        params : { page, limit, search, chatSidebar }
    }
    const response = await ApiHandler(payload)
    return response
   }catch(error){
    throw error
   }
}
export const getUserById = async (id: string) => {
  try {
    const payload = {
      method: "GET" as RequestMethod,
      url: `/admin/users/${id}`,
    };
    const response = await ApiHandler(payload);
    return response;
  } catch (error) {
    throw error;
  }
};
export const login = async (email: string, password: string) => {
  try {
    const payload = {
      method: "POST" as RequestMethod,
      url: "/admin/login",
      data: { email, password }
    };
    const response = await ApiHandler(payload);
    return response;
  } catch (error) {
    throw error;
  }
};
export const logout = async () => {
  try {
    const payload = {
      method: "POST" as RequestMethod,
      url: "/admin/logout"
    };
    const response = await ApiHandler(payload);
    return response;
  } catch (error) {
    throw error;
  }
};

export const toggleAiResponse = async ({ userId = "", status = true }) => {
  try {
    const payload = {
      method: "PUT" as RequestMethod,
      url: `/admin/users/${userId}/update`,
      data: { ai_response_enabled : status }
    };
    const response = await ApiHandler(payload);
    return response;
  } catch (error) {
    throw error;
  }
}