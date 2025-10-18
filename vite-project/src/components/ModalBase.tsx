import React, { type ReactNode } from 'react';

export interface ModalBaseProps {
    /** Заголовок, отображаемый в шапке модального окна */
    title: string;
    /** Функция обратного вызова для закрытия модального окна */
    onClose: () => void;
    /** Содержимое модального окна */
    children: ReactNode;
    /** Класс ширины Tailwind для контейнера модального окна (по умолчанию max-w-md) */
    size?: string;
}

/**
 * Базовый компонент модального окна, обеспечивающий оверлей и центрирование.
 */
export const ModalBase: React.FC<ModalBaseProps> = ({ title, onClose, children, size = 'max-w-md' }) => (
    // Оверлей (фон)
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 z-50">
        
        {/* Контейнер модального окна */}
        <div className={`bg-white rounded-xl shadow-2xl w-full ${size} p-6 transform transition-all`}>
            
            {/* Шапка (заголовок и кнопка закрытия) */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
                <button 
                    onClick={onClose} 
                    className="text-gray-400 hover:text-gray-600 text-xl font-bold transition duration-150"
                    aria-label="Close modal"
                >
                    &times;
                </button>
            </div>
            
            {/* Содержимое */}
            {children}
        </div>
    </div>
);