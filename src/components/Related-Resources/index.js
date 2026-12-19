
import React, { useEffect, useState } from "react";
import { Link } from "gatsby";
import { IoIosArrowRoundForward } from "@react-icons/all-files/io/IoIosArrowRoundForward";
import Card from "../Card";
import RelatedResourcesWrapper from "./relatedResources.style";
import { Col } from "../../reusecore/Layout";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "../../assets/css/slick-theme-lite.css";
import useHasMounted from "../../utils/useHasMounted";

const getSlidesToShow = () => {
  if (typeof window === "undefined") return 3;
  const width = window.innerWidth || document.documentElement.clientWidth;
  if (width <= 720) return 1;
  if (width <= 991) return 2;
  return 3;
};

const RelatedResources = props => {

  const { resourceType , relatedResources , mainHead , lastCardHead , linkToAllItems, fitContainer } = props;

  const hasMounted = useHasMounted();
  const [slidesToShow, setSlidesToShow] = useState(getSlidesToShow);

  useEffect(() => {
    const updateSlides = () => {
      setSlidesToShow(getSlidesToShow());
    };

    updateSlides();
    window.addEventListener("resize", updateSlides);
    return () => window.removeEventListener("resize", updateSlides);
  }, []);

  const shouldFitContainer = (frontmatter) => {
    if (typeof fitContainer === "boolean") return fitContainer;
    return frontmatter?.type === "Article" || frontmatter?.type === "Comparison";
  };

  const sliderSettings = {
    dots: slidesToShow < 3,
    arrows: slidesToShow === 3,
    infinite: false,
    speed: 500,
    slidesToShow,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 2,
          arrows: false,
          dots: true,
        },
      },
      {
        breakpoint: 720,
        settings: {
          slidesToShow: 1,
          arrows: false,
          dots: true,
        },
      },
    ],
  };

  return (
    <RelatedResourcesWrapper>
      <div className="widgets-title">
        <h3>{mainHead}</h3>
      </div>
      {
        hasMounted &&
                <Slider {...sliderSettings}>
                  {
                    resourceType === "resources" ? relatedResources.map(({ resource }) => {
                      return (
                        <Col className="cardCol" $xs={12} key={resource.fields.slug}>
                          <Card frontmatter={resource.frontmatter} fields={resource.fields} fitContainer={shouldFitContainer(resource.frontmatter)}/>
                        </Col>
                      );
                    }) : relatedResources.map((resource) => {
                      return (
                        <Col className="cardCol" $xs={12} key={resource.fields.slug}>
                          <Card frontmatter={resource.frontmatter} fields={resource.fields} fitContainer={shouldFitContainer(resource.frontmatter)}/>
                        </Col>
                      );
                    })
                  }
                  <Col $xs={12} $lg={12} className="allResources">
                    <div className="allResources_card">
                      <Link to={linkToAllItems}>
                        <h2>{lastCardHead}</h2>
                        <IoIosArrowRoundForward/>
                      </Link>
                    </div>
                  </Col>
                </Slider>
      }
    </RelatedResourcesWrapper>
  );
};

export default RelatedResources;