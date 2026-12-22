import React from 'react';
import './dotNavigation.css';

interface DotNavigationProps {
  numDots: number;
  activeIndex: number;
  onDotClick: (index: number) => void;
}

const DotNavigation: React.FC<DotNavigationProps> = ({ numDots, activeIndex, onDotClick }) => {
  const dots = [];
  for (let i = 0; i < numDots; i++) {
    dots.push(
      <button
        key={i}
        type="button"
        className={`dot ${activeIndex === i ? 'active' : ''}`}
        aria-label={`Ir para a imagem ${i + 1}`}
        aria-current={activeIndex === i ? 'true' : undefined}
        onClick={() => onDotClick(i)}
      ></button>
    );
  }

  return <div className="dot-navigation" role="group" aria-label="Escolher imagem">{dots}</div>;
};

export default DotNavigation;
