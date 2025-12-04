const { MMKV } = require("react-native-mmkv");

export const storage = new MMKV();

export const getUser = () => storage.getString("user");
export const saveUser = (val: string) => storage.set("user", val);
export const logoutUser = () => storage.delete("user");