import React from "react";
import CardOutlineWrapper from "./card-outline.style";

const CardOutline = (props) => {
  return (
    <CardOutlineWrapper>
      <div className="card-outline">
        <div className="card-image">
          <img src={ props.img } alt={ props.alt } />
        </div>
        <div>
          { props.link ? (
            <a href={ props.link } className="card-link">
              <h2 className="card-title">{ props.title }</h2>
              <p className="card-content">{ props.content }</p>
            </a>
          ) : (
            <>
              <h2 className="card-title">
                <button
                  type="button"
                  className="card-link"
                  onClick={ props.onClick }
                  aria-expanded={ props.expanded }
                  aria-controls={ props.controls }
                >
                  { props.title }
                </button>
              </h2>
              <p className="card-content">{ props.content }</p>
            </>
          ) }
        </div>
      </div>
    </CardOutlineWrapper>
  );
};

export default CardOutline;