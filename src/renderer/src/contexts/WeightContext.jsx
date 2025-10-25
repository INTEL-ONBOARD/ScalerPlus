import React, { createContext, useState, useEffect } from "react";

export const WeightContext = createContext();

export const WeightProvider = ({ children }) => {
  const [records, setRecords] = useState([]);

  // Load existing records from localStorage on mount
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("weightRecords")) || [];
    setRecords(stored);
  }, []);

  // Add a new record and persist to localStorage
  const addRecord = (record) => {
    const updated = [...records, record];
    setRecords(updated);
    localStorage.setItem("weightRecords", JSON.stringify(updated));
  };

  return (
    <WeightContext.Provider value={{ records, addRecord }}>
      {children}
    </WeightContext.Provider>
  );
};

export default WeightContext;
