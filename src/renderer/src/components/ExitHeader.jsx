import React from "react";
import exitIcon from "../assets/exit_header.png";

export default function ExitHeader(){
  
  const handleExit = () => {
    if (window.confirm("Are you sure you want to exit the application?")) {
      window.close();
    }
  };

  return (
    <div className="w-full flex justify-end items-center p-3">
      <img
        src={exitIcon}
        alt="Exit"
        className="w-7 h-7 cursor-pointer hover:opacity-80 transition"
        onClick={handleExit}
      />
    </div>
  );
};
