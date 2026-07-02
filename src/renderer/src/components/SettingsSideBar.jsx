import React from "react";
import settingsIcon from "../assets/settings_icon.png";

export default function SettingsSidebar({ activeSection, onSelect }) {
    const menuItems = [
        { id: "general", label: "General View" },
        { id: "application", label: "Application Settings" },
        { id: "transaction", label: "Transaction View" },
        { id: "line", label: "Line Summary" },
    ];

    return (
        <div className="w-1/4 py-16 px-6 border-r border-gray-300">
            <ul className="space-y-6">
                {menuItems.map((item) => (
                    <li
                        key={item.id}
                        onClick={() => onSelect(item.id)}
                        className={`flex items-center gap-3 p-3 cursor-pointer text-xl transition ${
                            activeSection === item.id
                                ? "font-bold text-black border-l-4 border-green-500 bg-gray-100"
                                : "text-gray-500 font-semibold hover:bg-gray-50"
                        }`}
                    >
                        <img
                            src={settingsIcon}
                            alt="Settings"
                            className="w-8 h-8"
                        />
                        {item.label}
			 {activeSection === item.id && (
                            <span className="ml-auto text-2xl">›</span>
                        )}
                        <hr className="border-t border-gray-300 my-3" />
                    </li>
                ))}
            </ul>
            
        </div>
    );
}