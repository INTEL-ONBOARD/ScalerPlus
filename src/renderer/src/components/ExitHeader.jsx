import React from "react";
import exitIcon from "../assets/exit_header.png";

export default function ExitHeader(){
  
  const handleExit = () => {
    if (window.confirm("Are you sure you want to exit the application?")) {
      window.close();
    }
  };

  return (
    <div className="w-full flex justify-end items-center p-2">
      <img
        src={exitIcon}
        alt="Exit"
        className="w-5 h-5 cursor-pointer hover:opacity-80 transition"
        onClick={handleExit}
      />
    </div>
  );
};
