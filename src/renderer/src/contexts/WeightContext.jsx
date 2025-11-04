import React, { createContext, useState, useEffect } from "react";

export const WeightContext = createContext();

export const WeightProvider = ({ children }) => {
  const [records, setRecords] = useState([]);
  const [bagRecords, setBagRecords] = useState([]);

  // Load existing records from localStorage on mount
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("weightRecords")) || [];
    const bagStored = JSON.parse(localStorage.getItem("bagRecords")) || [];
    setRecords(stored);
    setBagRecords(bagStored);
  }, []);

  // Add a new record and persist to localStorage
  const addRecord = (record) => {
    const updated = [...records, record];
    setRecords(updated);
    localStorage.setItem("weightRecords", JSON.stringify(updated));
  };

  const addBagRecord = (bagRec) => {
    const updated = [...bagRecords, bagRec];
    setBagRecords(updated);
    localStorage.setItem("bagRecords", JSON.stringify(updated));
  };

  return (
    <WeightContext.Provider value={{ records, addRecord, bagRecords, addBagRecord }}>
      {children}
    </WeightContext.Provider>
  );
};

export default WeightContext;
