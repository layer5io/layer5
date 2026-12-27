import React, { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import { Link } from "gatsby";
import {
  Container,
  ContentWrapper,
  ImageWrapper,
  ImageWrapperTwo,
  SvgRandomWrapper,
} from "./style.js";
import cursor from "./images/cursor.svg";
import person1 from "./images/cursor-1.svg";
import person2 from "./images/cursor-2.svg";
import person3 from "./images/cursor-3.svg";
import person4 from "./images/cursor-4.svg";
import wave from "./images/wave.svg";

const Features = (props) => {
  const { ref, entry, inView } = useInView({
    skip: props.cursor !== false,
    fallbackInView: false,
  });
  const container = entry?.target;
  const [waveStart, setWaveStart] = useState(false);
  function getPerson(index) {
    const persons = [person1, person2, person3, person4];
    return persons[index];
  }
  useEffect(() => {
    if (!inView || !container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const cursors = [...container.querySelectorAll(".person1, .person2")];
    const randomPosition = (element, width, height) => {
      const x = Math.random() * Math.max(0, width - element.clientWidth - 50);
      const y = Math.random() * Math.max(0, height - element.clientHeight - 50);
      return `translate(${x}px, ${y}px)`;
    };

    // Read both cursor positions before changing styles to avoid repeated layouts.
    const width = container.clientWidth;
    const height = container.clientHeight;
    const positions = cursors.map((element) => randomPosition(element, width, height));
    cursors.forEach((element, index) => {
      element.style.transform = positions[index];
    });

    let nextCursor = 0;
    const interval = window.setInterval(() => {
      const element = cursors[nextCursor];
      const position = randomPosition(element, container.clientWidth, container.clientHeight);
      element.style.transition = "transform 3s ease";
      element.style.transform = position;
      nextCursor = (nextCursor + 1) % cursors.length;
    }, 3000);

    return () => {
      window.clearInterval(interval);
      cursors.forEach((element) => {
        element.style.transition = "";
      });
    };
  }, [container, inView]);
  function mouseEnterEvent() {
    setWaveStart(true);
    setTimeout(() => {
      setWaveStart(false);
    }, 1000);
  }
  function mouseLeaveEvent() {
    setWaveStart(false);
  }
  const style = {
    cursor: props.show_custom_cursor ? `url(${cursor}), auto` : "",
  };
  return (
    <Container
      style={style}
      onMouseEnter={mouseEnterEvent}
      onMouseLeave={mouseLeaveEvent}
    >
      <ContentWrapper>
        <h2>{props.title}</h2>
        <p className="text">{props.desc}</p>
        {props.redirectLink ? <Link to={props.redirectLink}>Learn more &rarr;</Link>
          : (<div className="small-card-container">
            {props.redirectLinkWithImage.map((item) => (
              <Link key={item.text} className="small-card" to={item.redirect}>
                <img src={item.image} width={40} alt={item.alt} />
                <span>{item.text}</span>
              </Link>
            ))}
          </div>)}
      </ContentWrapper>
      {props.animationOne ? (
        <ImageWrapper ref={ref}>
          <SvgRandomWrapper
            className="person1"
            style={{ display: props.cursor ? "none" : "" }}
          >
            {waveStart && (
              <img
                src={wave}
                alt=""
                style={{ position: "absolute" }}
                className="waveAnimation"
              />
            )}
            <img src={getPerson(props.cursor * 2)} alt="" />
          </SvgRandomWrapper>
          <SvgRandomWrapper
            className="person2"
            style={{ display: props.cursor ? "none" : "" }}
          >
            <img src={getPerson(props.cursor * 2 + 1)} alt="" />
          </SvgRandomWrapper>
          <Link to={props.redirectLink ? props.redirectLink : props.redirectLinkWithImage[0].redirect}>
            <img src={props.imgLink} alt={props.title} width={877} height={476} loading="lazy" decoding="async" />
          </Link>
        </ImageWrapper>
      ) : (
        <ImageWrapperTwo ref={ref}>
          <SvgRandomWrapper
            className="person1"
            style={{ display: props.cursor ? "none" : "" }}
          >
            {waveStart && (
              <img
                src={wave}
                alt=""
                style={{ position: "absolute" }}
                className="waveAnimation"
              />
            )}
            <img src={getPerson(props.cursor * 2)} alt="" />
          </SvgRandomWrapper>
          <SvgRandomWrapper
            className="person2"
            style={{ display: props.cursor ? "none" : "" }}
          >
            <img src={getPerson(props.cursor * 2 + 1)} alt="" />
          </SvgRandomWrapper>
          <Link to={props.redirectLink ? props.redirectLink : props.redirectLinkWithImage[0].redirect}>
            <img src={props.imgLink} alt={props.title} width={877} height={476} loading="lazy" decoding="async" />
          </Link>
        </ImageWrapperTwo>
      )}
    </Container>
  );
};

export default Features;
