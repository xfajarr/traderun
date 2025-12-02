
import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CrosshairMode, IChartApi, ISeriesApi } from 'lightweight-charts';
import { useGameStore } from '../store/useGameStore';

export const LiveChart: React.FC = () => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const entryLineRef = useRef<any>(null);

  const activeBet = useGameStore((state) => state.player.activeBet);
  const history = useGameStore((state) => state.player.history);
  const currentPrice = useGameStore((state) => state.currentPrice);
  
  const [outcomeFlash, setOutcomeFlash] = useState<'WIN' | 'LOSS' | null>(null);
  const prevHistoryId = useRef<string | null>(null);

  // Watch for history updates to trigger flash
  useEffect(() => {
    const latestBet = history[0];
    if (latestBet && latestBet.id !== prevHistoryId.current && latestBet.result !== 'PENDING') {
      // Trigger flash
      setOutcomeFlash(latestBet.result as 'WIN' | 'LOSS');
      
      // Clear flash after animation
      const timer = setTimeout(() => {
        setOutcomeFlash(null);
      }, 800);

      prevHistoryId.current = latestBet.id;
      return () => clearTimeout(timer);
    }
  }, [history]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Initialize Chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#64748b',
        fontFamily: '"Chakra Petch", sans-serif',
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: 'rgba(255, 215, 0, 0.1)', style: 2 }, // Subtle Gold grid
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: true,
        rightOffset: 25,
        barSpacing: 3, // Tighter spacing for high freq
        fixLeftEdge: false,
        lockVisibleTimeRangeOnResize: true,
        rightBarStaysOnScroll: true,
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 215, 0, 0.2)', // Gold axis border
        scaleMargins: {
          top: 0.2, // Reduced top margin since we have CSS padding now
          bottom: 0.2,
        },
      },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: { visible: false },
        horzLine: {
          color: '#FFD700', // Gold crosshair
          labelBackgroundColor: '#FFD700',
        },
      },
      handleScroll: false,
      handleScale: false,
      kineticScroll: { touch: false, mouse: false },
    });

    const newSeries = chart.addAreaSeries({
      lineColor: '#FFD700', // Smooth Yellow
      topColor: 'rgba(255, 215, 0, 0.2)',
      bottomColor: 'rgba(255, 215, 0, 0.0)',
      lineWidth: 2,
      priceLineVisible: false, // We'll handle custom price ticker
    });

    chartRef.current = chart;
    seriesRef.current = newSeries;

    // Resize Handler
    const resizeObserver = new ResizeObserver((entries) => {
      // Wrap in requestAnimationFrame to avoid "ResizeObserver loop completed with undelivered notifications"
      window.requestAnimationFrame(() => {
        if (!chartRef.current) return;
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            chartRef.current.applyOptions({ width, height });
          }
        }
      });
    });

    resizeObserver.observe(chartContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, []);

  // Real-time Chart Update
  useEffect(() => {
    if (seriesRef.current) {
      seriesRef.current.update({
        time: Date.now() / 1000 as any,
        value: currentPrice,
      });
    }
  }, [currentPrice]);

  // Handle Bet Entry Line
  useEffect(() => {
    if (!seriesRef.current) return;

    // Clear existing
    if (entryLineRef.current) {
      seriesRef.current.removePriceLine(entryLineRef.current);
      entryLineRef.current = null;
    }

    if (activeBet) {
      entryLineRef.current = seriesRef.current.createPriceLine({
        price: activeBet.entryPrice,
        color: '#ffffff', // White for entry to stand out against yellow
        lineWidth: 2,
        lineStyle: 2, // Dashed
        axisLabelVisible: true,
        title: 'ENTRY',
      });
    }
  }, [activeBet?.id]); // Only recreate when bet ID changes

  return (
    <div className="relative w-full h-full group">
      <div ref={chartContainerRef} className="w-full h-full" />
      
      {/* Visual Flash Overlay */}
      <div 
        className={`
          pointer-events-none absolute inset-0 transition-opacity duration-700
          bg-gradient-to-t from-transparent via-transparent to-transparent
          ${outcomeFlash === 'WIN' ? 'opacity-100' : outcomeFlash === 'LOSS' ? 'opacity-100' : 'opacity-0'}
        `}
        style={{
          background: outcomeFlash === 'WIN' 
            ? 'radial-gradient(circle at center, rgba(0, 255, 157, 0.15) 0%, transparent 70%)'
            : outcomeFlash === 'LOSS' 
              ? 'radial-gradient(circle at center, rgba(255, 0, 85, 0.15) 0%, transparent 70%)' 
              : undefined,
          boxShadow: outcomeFlash === 'WIN'
            ? 'inset 0 0 50px rgba(0, 255, 157, 0.2)'
            : outcomeFlash === 'LOSS'
              ? 'inset 0 0 50px rgba(255, 0, 85, 0.2)'
              : 'none'
        }}
      />
      
      {/* Optional Central Status Text during flash */}
      {outcomeFlash && (
        <div className={`
          absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
          text-4xl font-black tracking-widest uppercase drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]
          animate-bounce
          ${outcomeFlash === 'WIN' ? 'text-game-up' : 'text-game-down'}
        `}>
          {outcomeFlash}
        </div>
      )}
    </div>
  );
};
