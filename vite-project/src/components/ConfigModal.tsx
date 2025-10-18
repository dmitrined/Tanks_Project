import React, { useState } from 'react';
import { useTank, type TankConfig } from '../context/TankContext';
// ИСПРАВЛЕНО: Правильный импорт из нового ModalBase.tsx
import { ModalBase } from './ModalBase'; 

interface ConfigModalProps {
    onClose: () => void;
    initialConfig: TankConfig[];
}

const ConfigModal: React.FC<ConfigModalProps> = ({ onClose, initialConfig }) => {
    const { saveConfig, showMessage } = useTank();
    const [configState, setConfigState] = useState<TankConfig[]>(initialConfig);

    const handleChange = (position: number, field: 'id' | 'volume', value: string) => {
        setConfigState(prev => 
            prev.map(item => 
                item.position === position ? { ...item, [field]: value } : item
            )
        );
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Проверка уникальности ID
        const newIds = configState.map(c => c.id).filter(id => id.trim() !== '');
        const uniqueIds = new Set(newIds);

        if (newIds.length !== uniqueIds.size) {
            showMessage('Fehler: Die Tank ID muss eindeutig sein.', 'error');
            return;
        }

        saveConfig(configState);
        onClose(); // Закрываем модальное окно после сохранения
    };

    return (
        <ModalBase title="Tank-Konfiguration" onClose={onClose} size="max-w-4xl">
            <form onSubmit={handleSave} className="space-y-4">
                <p className="text-sm text-gray-600">Bearbeiten Sie die ID (Tank Nr.) und das Volumen für jede Tank-Position (1-100). Speichern Sie, чтобы применить изменения.</p>
                
                <div className="overflow-y-auto max-h-[60vh] border rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-2 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">Pos.</th>
                                <th className="px-2 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider w-3/6">Tank ID / Nr.</th>
                                <th className="px-2 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider w-2/6">Volumen</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {configState.map((item) => (
                                <tr key={item.position} className="hover:bg-gray-50 border-t">
                                    <td className="px-2 py-2 text-sm text-gray-500">{item.position}</td>
                                    <td className="px-2 py-2">
                                        <input type="text" name={`id_${item.position}`} value={item.id} required 
                                            onChange={(e) => handleChange(item.position, 'id', e.target.value)}
                                            pattern="[A-Za-z0-9-]+" title="Nur Buchstaben, Zahlen und Bindestriche erlaubt"
                                            className="w-full border border-gray-300 rounded-md shadow-sm p-1 text-sm focus:ring-indigo-500 focus:border-indigo-500 font-semibold" />
                                    </td>
                                    <td className="px-2 py-2">
                                        <input type="text" name={`volume_${item.position}`} value={item.volume} required 
                                            onChange={(e) => handleChange(item.position, 'volume', e.target.value)}
                                            className="w-full border border-gray-300 rounded-md shadow-sm p-1 text-sm focus:ring-indigo-500 focus:border-indigo-500" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 text-right">
                    <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition duration-150 mr-2">Konfiguration speichern</button>
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition duration-150">Abbrechen</button>
                </div>
            </form>
        </ModalBase>
    );
};

export default ConfigModal;