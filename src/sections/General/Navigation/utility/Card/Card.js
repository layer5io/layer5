import React from "react";
import { Link } from "gatsby";
import { IoIosArrowRoundForward } from "@react-icons/all-files/io/IoIosArrowRoundForward";
import Image from "../image";
import CardWrapper from "./card.style";

const Card = ({ frontmatter, fields }) => {
  if (frontmatter.thumbnail.img !== undefined) {
    return (
    <CardWrapper>
      <Link className="anchor" to={fields.slug}>
        <div className="post-block">
          <div className="post-thumb-block">
            <img src={frontmatter.thumbnail.img} alt={frontmatter.title} />
          </div>
          <div className="post-content-block">
            <h2 className="post-title">
              {frontmatter.title}
            </h2>
            <div className="readmore-btn-wrapper">
              <span className="readmore-btn">
                see more <IoIosArrowRoundForward />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </CardWrapper>
    );
  } else {
    return (
    <CardWrapper>
      <Link className="anchor" to={fields.slug}>
        <div className="post-block">
          <div className="post-thumb-block">
            <Image
              {...(frontmatter.thumbnail || frontmatter.thumbnail_svg)}
              imgStyle={{ objectFit: "cover" }}
              alt={frontmatter.title}
            />
          </div>
          <div className="post-content-block">
            <h2 className="post-title">
              {frontmatter.title}
            </h2>
            <div className="readmore-btn-wrapper">
              <span className="readmore-btn">
                see more <IoIosArrowRoundForward />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </CardWrapper>
    );
  }
};

export default Card;
