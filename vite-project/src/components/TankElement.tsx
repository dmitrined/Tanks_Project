// src/components/TankElement.tsx
import React from 'react';
import { useTank, type TankConfig, type TankData } from '../context/TankContext';
import styles from '../styles/TankPlan.module.css';

interface TankElementProps {
  config: TankConfig;
}

const TankElement: React.FC<TankElementProps> = ({ config }) => {
  const { tanksData, openDetailsModal } = useTank();
  const data: TankData | undefined = tanksData[config.id];

  const status = data?.status || 'config-error';
  const className = `${styles.tank} ${styles[`tank-${status}`]}`;

  return (
    <div
      className={className}
      onClick={() => openDetailsModal(config.id)}
    >
      <span className={styles.tankTextLg}>{config.id}</span>
      <span className={styles.tankTextSm}>{config.volume}</span>
    </div>
  );
};

export default TankElement;