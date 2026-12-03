
import React, { useEffect, useRef } from "react";
import { graphql, useStaticQuery } from "gatsby";
import PageHeader from "../../../reusecore/PageHeader";
import { Link } from "gatsby";
import Slider from "react-slick";
import { BooksPageWrapper } from "./BooksGrid.style";

const BooksPage = ({ hide_path }) => {
  const sliderRef = useRef(null);
  const isSlidingRef = useRef(false);
  const hoveredCardRef = useRef(null);
  const lastSlidIndexRef = useRef(null);
  const slideTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (slideTimerRef.current) {
        clearTimeout(slideTimerRef.current);
      }
    };
  }, []);

  const data = useStaticQuery(
    graphql`query allBooks {
  allMdx(
    filter: {fields: {collection: {eq: "service-mesh-books"}}, frontmatter: {published: {eq: true}}}
    sort: {frontmatter: {date: ASC}}
  ) {
    nodes {
      id
      frontmatter {
        title
        author
        abstract
        cover {
          extension
          publicURL
        }
      }
      fields {
        slug
      }
    }
  }
}`
  );

  let path = hide_path ? "" : "Books";

  const slideIfClipped = (index, card) => {
    if (isSlidingRef.current || !sliderRef.current || !card) return;
    const list = card.closest(".slick-list");
    if (!list) return;

    const cardRect = card.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const isClippedOnSide =
      cardRect.right > listRect.right - 2 || cardRect.left < listRect.left + 2;

    if (isClippedOnSide) {
      isSlidingRef.current = true;
      lastSlidIndexRef.current = index;
      sliderRef.current.slickGoTo(index);
      if (slideTimerRef.current) {
        clearTimeout(slideTimerRef.current);
      }
      slideTimerRef.current = setTimeout(() => {
        slideTimerRef.current = null;
        isSlidingRef.current = false;
      }, 450);
    }
  };

  const handleBookHover = (index, event) => {
    hoveredCardRef.current = { index, element: event.currentTarget };
    slideIfClipped(index, event.currentTarget);
  };

  const handleBookLeave = (event) => {
    if (hoveredCardRef.current?.element === event.currentTarget) {
      hoveredCardRef.current = null;
    }
  };

  const handleAfterChange = () => {
    if (slideTimerRef.current) {
      clearTimeout(slideTimerRef.current);
      slideTimerRef.current = null;
    }
    isSlidingRef.current = false;
    const hovered = hoveredCardRef.current;
    if (hovered && hovered.index !== lastSlidIndexRef.current) {
      slideIfClipped(hovered.index, hovered.element);
    }
  };

  var settings = {
    focusOnSelect: false,
    lazyLoad: true,
    infinite: false,
    speed: 400,
    slidesToShow: 3.5,
    slidesToScroll: 1,
    afterChange: handleAfterChange,
    responsive: [
      {
        breakpoint: 1400,
        settings: {
          slidesToShow: 3,
        }
      },
      {
        breakpoint: 700,
        settings: {
          slidesToShow: 2.25,
        }
      },
      {
        breakpoint: 550,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          centerMode: true,
          centerPadding: "0px",
          swipeToSlide: true,
        }
      },
    ]
  };

  return (
    <BooksPageWrapper>
      <PageHeader title="Service mesh with the best" path={path}/>
      <h2 className="sub-heading">Learn to service mesh from the world’s authority </h2>
      <div className="books_caraousel">
        <Slider ref={sliderRef} {...settings}>
          {data.allMdx.nodes.map(({ id, frontmatter, fields }, index) => (
            <div
              className="book_image"
              key={id}
              onMouseEnter={(event) => handleBookHover(index, event)}
              onMouseLeave={handleBookLeave}
              onFocus={(event) => handleBookHover(index, event)}
              onBlur={handleBookLeave}
            >
              <div className="blog-slider_img">
                <img src={frontmatter.cover.publicURL} alt={frontmatter.title} />
              </div>
              <Link className="book-page_link" to={fields.slug} aria-label={frontmatter.title}/>
            </div>
          ))}
        </Slider>
      </div>
    </BooksPageWrapper>
  );
};

export default BooksPage;
