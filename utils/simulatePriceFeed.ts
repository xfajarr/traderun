
import { useGameStore } from '../store/useGameStore';

let animationFrameId: number;

export const startPriceSimulation = () => {
  if (animationFrameId) cancelAnimationFrame(animationFrameId);

  // Simulation parameters
  let velocity = 0;
  let trend = 0;
  let frameCount = 0;

  const loop = () => {
    const state = useGameStore.getState();
    let currentPrice = state.currentPrice;

    frameCount++;

    // Randomize trend occasionally (slower trend changes)
    if (frameCount % 240 === 0) {
      trend = (Math.random() - 0.5) * 0.02;
    }

    // Adjust volatility based on price magnitude (crypto moves in %)
    // Reduced factors to slow down movement while keeping it smooth
    const volatilityBase = currentPrice * 0.000015; 
    const acceleration = (Math.random() - 0.5) * volatilityBase;
    
    velocity += acceleration;
    velocity += trend * (currentPrice * 0.00003);
    
    // Damping to prevent runaway prices
    velocity *= 0.96;

    currentPrice += velocity;

    // Hard floor
    if (currentPrice < 0.01) {
        currentPrice = 0.01;
        velocity = Math.abs(velocity);
    }

    // Push update
    state.addPriceTick(currentPrice);

    animationFrameId = requestAnimationFrame(loop);
  };

  loop();
};

export const stopPriceSimulation = () => {
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
};
