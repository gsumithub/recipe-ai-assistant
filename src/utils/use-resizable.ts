"use client";

import { useState, useCallback, useEffect } from "react";

interface UseResizableProps {
  initialWidth: number;
  minWidth: number;
  maxWidth: number;
  direction: "left" | "right"; // Left sidebar resizes to the right, Right sidebar resizes to the left
}

export function useResizable({
  initialWidth,
  minWidth,
  maxWidth,
  direction,
}: UseResizableProps) {
  const [width, setWidth] = useState(initialWidth);
  const [isResizing, setIsResizing] = useState(false);

  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      let newWidth = width;
      if (direction === "right") {
        // Left sidebar resizing
        newWidth = e.clientX;
      } else {
        // Right sidebar resizing
        newWidth = window.innerWidth - e.clientX;
      }

      if (newWidth >= minWidth && newWidth <= maxWidth) {
        setWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    // Apply global cursor class to body during drag to prevent cursor flickering
    document.body.classList.add("is-resizing");

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      document.body.classList.remove("is-resizing");
    };
  }, [isResizing, width, minWidth, maxWidth, direction]);

  return {
    width,
    isResizing,
    startResize,
  };
}
