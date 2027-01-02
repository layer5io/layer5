import React, { useEffect, useState } from "react";
import { Link } from "gatsby";
import styled from "styled-components";

const JoinCommunityWrapper = styled.div`
  width: 18rem;

  @media screen and (max-width: 750px) {
    display: none;
  }

  @media screen and (min-width: 751px) and (max-width: 1279px) {
    display: none;
  }
  .intra-page {
    position: sticky;
    top: 17rem;
    right: 0rem;
    margin-right: 1rem;
    margin-top: 17rem;
    padding-bottom: 5rem;
    padding-right: 2rem;
    align-items: left;
    justify-content: space-around;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .list {
      color: ${(props) => props.theme.menuColor};
    }
    .active {
      font-weight: 700;
      color: ${(props) => props.theme.secondaryColor};
    }

    ul {
      list-style: none;
      top: 3rem;
      li {
        padding-bottom: 0.5rem;
        padding-top: 0.5rem;
      }
    }
    @media only screen and (min-width: 1280px) and (max-width: 1350px) {
      padding-right: 0rem;
      margin-right: 0rem;
    }
    @media only screen and (max-width: 950px) {
      width: 0;
      opacity: 0;
      height: 0;
      transition: none;
      visibility: hidden;
    }
  }

  .learn {
    width: 10rem;
  }
`;

function IntraPage({ contents: providedContents }) {
  const [scannedContents, setScannedContents] = useState([]);

  // Pages that build their own layout pass an explicit list of sections.
  // Pages rendered through the MDX template instead expose their sections
  // as anchors inside `.main-content`, which are discovered here.
  const hasProvidedContents = Boolean(providedContents && providedContents.length);

  useEffect(() => {
    if (hasProvidedContents) {
      return;
    }
    const anchors = document.querySelectorAll(".main-content > a");
    console.log(anchors);
    if (anchors) {
      setScannedContents(
        Array.from(anchors).map((a) => ({
          id: a.id,
          link: `#${a.id}`,
          text: a.id,
        }))
      );
    }
  }, [hasProvidedContents]);

  const contents = hasProvidedContents ? providedContents : scannedContents;

  const [intapath, setIntapath] = useState(null);
  useEffect(() => {
    const path = window.location.pathname;
    setIntapath(path);
  }, []);

  return (
    <JoinCommunityWrapper>
      <div className="intra-page">
        <ul>
          {contents.map((x) => (
            <li key={x.id} className="list">
              <Link
                to={`${intapath}${x.link}`}
                key={x.id}
                activeClassName="active"
              >
                {x.text}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </JoinCommunityWrapper>
  );
}

export default IntraPage;
