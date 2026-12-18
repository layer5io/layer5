import React from "react";
import styled from "styled-components";
import { Row, Col } from "../../reusecore/Layout";
import Button from "../../reusecore/Button";
import {
  MarketingHoneypot,
  MarketingStatus,
  marketingPreferencesUrl,
  useMarketingForm,
} from "../MarketingForm";
import {
  clearCustomValidity,
  handleRequiredEmailInvalid,
} from "../ContactForm/emailValidation";
import hero from "./hero.webp";

const CommunityCallCardWrapper = styled.div`
  box-shadow: 0 1px 30px 0 ${(props) => props.theme.shadowLightColor};
  .card-img {
    height: 12.5rem;
    width: 100%;
    object-fit: cover;
    filter: brightness(50%);
  }
  .card-text {
    margin-top: -7px;
    padding: 1.25rem;
    h4 {
      font-weight: 700;
      margin-bottom: 10px;
    }
    .highlight {
      color: ${(props) => props.theme.secondaryColor};
    }
    p {
      line-height: 20px;
    }
    .unsubscribe {
      margin-top: 0.9375rem;
      font-size: 0.75rem;
      color: #cccccc;
      text-align: center;
      line-height: 10px;
    }
  }
  form {
    display: flex;
    width: 100%;

    .inputrow {
      padding: 1rem;
      width: 100%;
      background: #f5f7fa;
      border: 1px solid white;
      border-radius: 7px;
    }
    button {
      padding: 10px;
      min-width: auto;
    }
  }
`;

const CommunityCallCard = ({ hero_image }) => {
  const { status, message, handleSubmit } = useMarketingForm("community-call");

  return (
    <CommunityCallCardWrapper>
      <img
        className="card-img"
        alt="community"
        src={hero_image ? hero_image : hero}
      />
      <div className="card-text">
        <h4> Community Meeting </h4>
        <p>
          {" "}
          Layer5 hosts weekly community calls where users and contributors
          discuss cloud native topics and demonstrate advancements of its open
          source projects.{" "}
        </p>
        <h4 className="highlight"> Interested? </h4>
        <p> You can register below for the next Layer5 community meeting. </p>
        <Row>
          {status === "success" ? (
            <MarketingStatus status={status} message={message} />
          ) : (
            <form name="registerform" method="post" onSubmit={handleSubmit}>
              <Col $xs={7}>
                <input
                  className="inputrow subscribe-email"
                  type="email"
                  placeholder="Email Address"
                  name="EMAIL"
                  id="mce-EMAIL"
                  required
                  onInvalid={handleRequiredEmailInvalid}
                  onInput={clearCustomValidity}
                />
              </Col>
              <Col $xs={3}>
                <MarketingHoneypot />
                <Button
                  $secondary
                  type="submit"
                  title="Subscribe"
                  id="mc-embedded-subscribe"
                  disabled={status === "submitting"}
                />
              </Col>
              <MarketingStatus status={status} message={message} />
            </form>
          )}
        </Row>
        <p className="unsubscribe">
          You can <a href={marketingPreferencesUrl()}>unsubscribe</a> any time.
          No spam.
        </p>
      </div>
    </CommunityCallCardWrapper>
  );
};

export default CommunityCallCard;
