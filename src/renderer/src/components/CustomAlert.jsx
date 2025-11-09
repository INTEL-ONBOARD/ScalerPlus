import React from "react";

export default function CustomAlert({ message, onClose }) {
    if (!message) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-transparent z-50">
            <div className="bg-white border rounded-md w-[500px] outline-none shadow-3xl">
                <div className="flex items-center justify-between bg-[#F0F3F9] border-b px-3 py-1 text-[13px] text-gray-700 font-semibold">
                    scalerplus
                    <button
                    className="hover: font-bold" 
                    onClick={onClose}>X</button>
                </div>

                <div className="text-start">
                    <p className="text-black my-5 mx-3 leading-relaxed">
                        {message}
                    </p>

                    <div className="flex items-center justify-end bg-[#F0F0F0] border-t px-3 py-1 text-[13px] text-gray-700 font-semibold">
                        <button className="px-10 py-1 bg-white border rounded-lg text-[13px] text-black hover:bg-blue-100 active:bg-[#F0F3F9] active:translate-y-[1px]"
                            onClick={onClose}
                        >
                            OK
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
