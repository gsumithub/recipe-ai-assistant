import { useState, useRef, useCallback } from "react";

export function useMobileChat(defaultHeight = 50) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHeight, setChatHeight] = useState(defaultHeight);
  const [isDragging, setIsDragging] = useState(false);
  
  const startY = useRef(0);
  const startHeight = useRef(defaultHeight);

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    startY.current = clientY;
    startHeight.current = chatHeight;

    const handleDragMove = (moveEvent: MouseEvent | TouchEvent) => {
      const currentY = "touches" in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
      const deltaY = startY.current - currentY; // Upwards is positive
      const deltaHeightPct = (deltaY / window.innerHeight) * 100;
      
      // Keep drawer height bounded between 25vh and 90vh
      const newHeight = Math.max(25, Math.min(90, startHeight.current + deltaHeightPct));
      setChatHeight(newHeight);
    };

    const handleDragEnd = () => {
      setIsDragging(false);
      window.removeEventListener("mousemove", handleDragMove);
      window.removeEventListener("mouseup", handleDragEnd);
      window.removeEventListener("touchmove", handleDragMove);
      window.removeEventListener("touchend", handleDragEnd);
    };

    window.addEventListener("mousemove", handleDragMove);
    window.addEventListener("mouseup", handleDragEnd);
    window.addEventListener("touchmove", handleDragMove, { passive: true });
    window.addEventListener("touchend", handleDragEnd);
  }, [chatHeight]);

  return {
    isChatOpen,
    setIsChatOpen,
    chatHeight,
    setChatHeight,
    isDragging,
    handleDragStart,
  };
}
