import { createContext, useContext } from 'react';

const TabContext = createContext();

export const useTabContext = () => {
  return useContext(TabContext);
};

export { TabContext };