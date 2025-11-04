import React from "react";
import settingsIcon from "../assets/settings_icon.png";

export default function SettingsSidebar({ activeSection, onSelect }) {
    const menuItems = [
        { id: "general", label: "General Settings" },
        { id: "application", label: "Application Settings" },
    ];

    return (
        <div className="w-1/3 py-10 px-6">
            <ul className="space-y-3">
                {menuItems.map((item) => (
                    <li
                        key={item.id}
                        onClick={() => onSelect(item.id)}
                        className={`flex items-center gap-2 p-3 cursor-pointer transition border-b ${activeSection === item.id
                            ? "font-medium border-black"
                            : "text-gray-700 "
                            }`}
                    >
                        <img
                            src={settingsIcon}
                            alt="Settings"
                            className="w-6 h-6"
                        />
                        {item.label}
                        {activeSection === item.id && (
                            <span className="ml-auto text-lg">›</span>
                        )}
                        <hr className="border-t border-gray-300 my-3" />
                    </li>
                ))}
            </ul>
        </div>
    );
}
