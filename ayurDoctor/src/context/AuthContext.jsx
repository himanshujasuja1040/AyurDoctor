import React, { createContext, useState } from "react";

export const AuthContext = createContext();

function AuthProvider({ children }) {
  const [selectedDoctor, setSelectedDoctor] = useState();
  const [currentView, setcurrentView] = useState("find-doctors");
  const [loggedIn, setloggedIn] = useState(false);
  const [userDetail, setuserDetail] = useState();
  const [intendedView, setIntendedView] = useState(null); // New state to store intended view before login

  // Call this method after user logs in successfully
  const loginUser = (userData) => {
    setuserDetail(userData);
    setloggedIn(true);

    if (intendedView) {
      setcurrentView(intendedView.view);
      if (intendedView.params?.selectedDoctor) {
        setSelectedDoctor(intendedView.params.selectedDoctor);
      }
      setIntendedView(null); // Clear intended view after navigation
    } else {
      setcurrentView("dashboard"); // Default after login
    }
  };

  // Call on logout
  const logoutUser = () => {
    setloggedIn(false);
    setuserDetail(null);
    setSelectedDoctor(null);
    setcurrentView("find-doctors");
  };

  return (
    <AuthContext.Provider
      value={{
        selectedDoctor,
        setSelectedDoctor,
        currentView,
        setcurrentView,
        loggedIn,
        setloggedIn,
        userDetail,
        setuserDetail,
        intendedView,
        setIntendedView,
        loginUser,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
