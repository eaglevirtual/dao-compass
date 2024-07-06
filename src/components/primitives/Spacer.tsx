import React from "react"

// Define the prop types for the Spacer component
interface SpacerProps {
  height: number | string // Height can be a number (interpreted as pixels) or a string (to support other units like rem, em, %)
}

// Spacer component definition
const Spacer: React.FC<SpacerProps> = ({ height }) => {
  // Inline style object to set the height
  const style = {
    height: typeof height === "number" ? `${height}px` : height
  }

  // Return a div with the specified height
  return <div style={style} />
}

export default Spacer
