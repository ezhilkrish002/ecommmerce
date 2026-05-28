import React from "react";

const StarRating = ({ rate }) => {

  const fullStars = Math.floor(rate);
  const halfStar = rate % 1 >= 0.5;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>

      {[...Array(5)].map((_, index) => {

        let color = "#d1d5db"; 

        if (index < fullStars) {
          color = "#f59e0b"; 
        } else if (index === fullStars && halfStar) {
          color = "#f59e0b";
        }

        return (
          <span
            key={index}
            style={{
              fontSize: "14px",
              color: color,
              opacity: index === fullStars && halfStar ? 0.5 : 1
            }}
          >
            ★
          </span>
        );
      })}

      <span
        style={{
          fontSize: "12px",
          color: "#6b7280",
          marginLeft: 4
        }}
      >
        {rate}
      </span>

    </div>
  );
};

export default StarRating;