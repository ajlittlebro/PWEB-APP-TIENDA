import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import { getRolRequest, getRolesRequest } from "../api/roles.js";

import { rolesContext } from "./RolesContext.js";

export function RolProvider({ children }) {
  const [roles, setRoles] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const getRoles = useCallback(async () => {
    try {
      if (!dataLoaded) {
        const res = await getRolesRequest();
        setRoles(res.data);
        setDataLoaded(true);
      }
    } catch (error) {
      console.error(error);
    }
  }, [dataLoaded]);

  const getRol = useCallback(async (id) => {
    try {
      const res = await getRolRequest(id);
      return res.data;
    } catch (error) {
      console.error(error);
    }
  }, []);

  return (
    <rolesContext.Provider
      value={{
        roles,
        getRol,
        getRoles,
        setDataLoaded,
      }}
    >
      {children}
    </rolesContext.Provider>
  );
}

RolProvider.propTypes = { children: PropTypes.node.isRequired };
