import React from "react";
import { Col, Row } from "../../reusecore/Layout";
import forum_icon from "../../assets/images/socialIcons/forum.svg";
import mail_icon from "../../assets/images/socialIcons/mail_keppel.svg";
import slack_icon from "../../assets/images/socialIcons/slack-light.svg";
import { ReactComponent as TwitterIcon } from "../../assets/images/socialIcons/twitter.svg";
import github_icon from "../../assets/images/socialIcons/github.svg";
import youtube_icon from "../../assets/images/socialIcons/youtube.svg";
import docker_icon from "../../assets/images/socialIcons/docker.svg";
import linkedin_icon from "../../assets/images/socialIcons/linkedin-light.svg";
import bluesky_icon from "../../assets/images/socialIcons/bluesky.svg";
import HoverTooltip from "../HoverTooltip";
import SocialLinksWrapper from "./sociallinkscolor.style";

const SocialLinksColor = () => {
  return (
    <SocialLinksWrapper>
      <Col $xs={12}>
        <Row className="social_icons">
          <HoverTooltip title="Layer5 Discussion Forum">
            <a
              href="https://discuss.meshery.io"
              target="_blank"
              rel="noreferrer"
              aria-label="Layer5 Discussion Forum"
            >
              <img height="30px" src={forum_icon} alt="forum" loading="lazy" />
            </a>
          </HoverTooltip>
          <HoverTooltip title="Email Layer5 Community">
            <a
              className="mail_icon"
              href="mailto:community@layer5.io"
              target="_blank"
              rel="noreferrer"
              aria-label="Email Layer5 Community"
            >
              <img height="30px" src={mail_icon} alt="mail" loading="lazy" />
            </a>
          </HoverTooltip>
          <HoverTooltip title="Join Layer5 on Slack">
            <a
              href="https://slack.layer5.io/"
              target="_blank"
              rel="noreferrer"
              aria-label="Join Layer5 on Slack"
            >
              <img
                className="slack"
                height="30px"
                src={slack_icon}
                alt="slack"
                loading="lazy"
              />
            </a>
          </HoverTooltip>
          <HoverTooltip title="Follow Layer5 on X (Twitter)">
            <a
              href="https://x.com/layer5"
              target="_blank"
              rel="noreferrer"
              className="footer_twitter"
              aria-label="Follow Layer5 on X (Twitter)"
            >
              <TwitterIcon />
            </a>
          </HoverTooltip>
          <HoverTooltip title="Follow Layer5 on Bluesky">
            <a
              className="bluesky_icon"
              href="https://bsky.app/profile/layer5.bsky.social"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow Layer5 on Bluesky"
            >
              <img
                className="bluesky"
                height="30px"
                src={bluesky_icon}
                alt="bluesky"
                loading="lazy"
              />
            </a>
          </HoverTooltip>
          <HoverTooltip title="Layer5 on GitHub">
            <a
              href="https://github.com/layer5io"
              target="_blank"
              rel="noreferrer"
              className="github"
              aria-label="Layer5 on GitHub"
            >
              <img
                height="30px"
                src={github_icon}
                alt="github"
                loading="lazy"
              />
            </a>
          </HoverTooltip>
          <HoverTooltip title="Layer5 on LinkedIn">
            <a
              href="https://www.linkedin.com/company/layer5"
              target="_blank"
              rel="noreferrer"
              aria-label="Layer5 on LinkedIn"
            >
              <img
                className="linkedin"
                height="30px"
                src={linkedin_icon}
                alt="linkedin"
                loading="lazy"
              />
            </a>
          </HoverTooltip>
          <HoverTooltip title="Layer5 on YouTube">
            <a
              className="youtube_icon"
              href="https://youtube.com/Layer5io?sub_confirmation=1"
              target="_blank"
              rel="noreferrer"
              aria-label="Layer5 on YouTube"
            >
              <img
                className="youtube"
                height="30px"
                src={youtube_icon}
                alt="youtube"
                loading="lazy"
              />
            </a>
          </HoverTooltip>
          <HoverTooltip title="Layer5 on Docker Hub">
            <a
              className="docker_icon"
              href="https://hub.docker.com/u/layer5/"
              target="_blank"
              rel="noreferrer"
              aria-label="Layer5 on Docker Hub"
            >
              <img
                className="docker"
                height="30px"
                src={docker_icon}
                alt="docker"
                loading="lazy"
              />
            </a>
          </HoverTooltip>
        </Row>
      </Col>
    </SocialLinksWrapper>
  );
};

export default SocialLinksColor;
