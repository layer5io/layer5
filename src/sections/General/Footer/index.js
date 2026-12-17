import React from "react";
import { Link } from "gatsby";
import { Container, Row, Col } from "../../../reusecore/Layout";
import logo from "../../../assets/images/layer5/layer5-only/svg/layer5-light-bg.svg";
import SocialLinksColor from "../../../components/SocialLinks-Color";
import Button from "../../../reusecore/Button";
import {
  MarketingHoneypot,
  MarketingStatus,
  useMarketingForm,
} from "../../../components/MarketingForm";
import {
  clearCustomValidity,
  handleRequiredEmailInvalid,
} from "../../../components/ContactForm/emailValidation";
import FooterWrapper from "./footer.style";
import bubblesElement from "./images/bubbles-element.svg";

const Footer = ({ location }) => {
  var currentYear = new Date().getFullYear();
  const { status, message, handleSubmit } =
    useMarketingForm("footer-subscribe");

  const getUrl = (pathname) => {
    // remove ".html" that results in live production build
    if (pathname.endsWith(".html")) {
      pathname = pathname.replace(".html", "");
    }

    const indexUrl = [
      "/",
      "/blog",
      "/careers",
      "/meshery",
      "/kanvas",
      "/community",
      "/handbook",
      "projects",
      "/resources",
      "/learn",
    ];

    const test = {
      mdx: function (path) {
        let returnPath = "";
        return (
          [
            "/blog/",
            "/careers/",
            "/community/events",
            "/integrations/",
            "/landscape/",
            "/members/",
            "/news/",
            "/programs",
            "/projects/",
            "/resources/",
            "/workshops/",
          ].some((check) => {
            returnPath = check;
            return path.startsWith(check);
          }) && `src/collections${returnPath}`
        );
      },

      learningPath: function (path) {
        return (
          path.startsWith("/learn/learning-paths/") &&
          `content-learn${pathname.replace("learn/learning-paths/", "")}`
        );
      },

    };

    if (pathname.length > 1 && pathname.endsWith("/")) {
      pathname = pathname.slice(0, -1);
    }

    // Some collections are served under a different URL prefix, and the
    // slug in the URL does not always match the folder name in the
    // collection, so link to the collection itself instead of guessing
    // a file path that may not exist.
    const collectionUrl = [
      [
        "/cloud-native-management/meshery/integrations/",
        "src/collections/integrations",
      ],
      ["/community/events", "src/collections/events"],
      ["/company/news/", "src/collections/news"],
      ["/learn/kanvas-labs/", "src/collections/kanvas-labs"],
      ["/learn/service-mesh-books/", "src/collections/service-mesh-books"],
      ["/learn/workshops/", "src/collections/workshops"],
    ];
    const collection = collectionUrl.find(([prefix]) =>
      pathname.startsWith(prefix),
    );
    if (collection) {
      return `https://github.com/layer5io/layer5/tree/master/${collection[1]}`;
    }

    if (pathname.startsWith("/community/handbook/")) {
      return "https://github.com/layer5io/layer5/tree/master/src/collections/handbook";
    }

    if (pathname.startsWith("/community/members/")) {
      return "https://github.com/layer5io/layer5/tree/master/src/collections/members";
    }

    // Pages that live in a folder of their own, so the file is index.js
    // inside that folder rather than a file named after the page.
    const indexPage = [
      "/cloud-native-management/kanvas/collaborate",
      "/cloud-native-management/kanvas/collaborate/peer-reviews",
      "/cloud-native-management/solutions",
      "/community/adventures-of-five-and-friends",
      "/community/handbook",
      "/company/legal",
      "/pricing",
      "/products",
      "/products/academy",
    ];
    // The two GitOps subpages are flat files, not folders with an index.js.
    const flatPage = [
      "/solutions/gitops/performance-management",
      "/solutions/gitops/snapshot",
    ];
    if (
      indexPage.includes(pathname) ||
      (pathname.startsWith("/solutions/") && !flatPage.includes(pathname))
    ) {
      return `https://github.com/layer5io/layer5/blob/master/src/pages${pathname}/index.js`;
    }

    return test.mdx(pathname)
      ? `https://github.com/layer5io/layer5/tree/master/${test.mdx(pathname)}`
      : test.learningPath(pathname)
        ? `https://github.com/layer5io/layer5/tree/master/${test.learningPath(pathname)}`
          : `https://github.com/layer5io/layer5/blob/master/src/pages${
              pathname == "/" ? "" : pathname
            }${indexUrl.some((str) => pathname.endsWith(str)) ? "/index" : ""}.js`;
  };

  return (
    <FooterWrapper>
      <img
        className="section__particle"
        src={bubblesElement}
        alt=""
        width="674"
        height="666"
      />
      <Container>
        <Row className="footer-head">
          <Col className="footer_logo-icons" $sm={3}>
            <Link to="/">
              <img
                src={logo}
                className="footer-logo"
                alt="Layer5"
                width="200"
                height="54"
              />
            </Link>
          </Col>
          <Col className="footer_logo-icons" $sm={9}>
            <SocialLinksColor />
          </Col>
        </Row>
        <Row
          style={{
            flexWrap: "wrap",
          }}
        >
          <Col $xs={12} $lg={3}>
            <p className="desc-info">
              Layer5 is the steward of Meshery and creator of Kanvas, the
              collaborative canvas for cloud-native infrastructure. We bridge
              the gap between design and operation, allowing engineers to
              create, configure, and deploy orchestratable diagrams in real
              time. Whether managing Kubernetes or multi-cloud environments,
              Layer5 provides the tooling needed to oversee modern
              infrastructure with confidence.
            </p>
          </Col>
          <Col className="sections_col" $xs={12} $lg={9}>
            <Row>
              <div className="footer-sections odd-col">
                <h3 className="section-title">
                  <Link className="title-link" to="/resources">
                    RESOURCES
                  </Link>
                </h3>
                <ul className="section-categories">
                  <li>
                    <a className="category-link" href="https://docs.layer5.io">
                      Docs
                    </a>
                  </li>
                  <li>
                    <Link className="category-link" to="/learn/academy">
                      Academy
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/blog">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <a
                      className="category-link"
                      href="https://docs.layer5.io/videos"
                    >
                      Videos
                    </a>
                  </li>
                  <li>
                    <Link className="category-link" to="/learn/learning-paths">
                      Learning Paths
                    </Link>
                  </li>
                  {/* <li>
                    <Link className="category-link" to="/resources">
                      Resource Library
                    </Link>
                  </li> */}
                  <li>
                    <Link className="category-link" to="/learn/workshops">
                      Cloud Native Workshops
                    </Link>
                  </li>
                  {/* <li>
                    <Link
                      className="category-link"
                      to="/learn/kanvas-labs"
                    >
                      Cloud Native Interactive Labs
                    </Link>
                  </li> */}
                </ul>
              </div>
              <div className="footer-sections even-col">
                <h3 className="section-title">
                  <Link className="title-link" to="/community">
                    COMMUNITY
                  </Link>
                </h3>
                <ul className="section-categories">
                  <li>
                    <Link className="category-link" to="/community/events">
                      Events
                    </Link>
                  </li>
                  <li>
                    <a
                      className="category-link"
                      href="https://discuss.meshery.io"
                    >
                      Forum
                    </a>
                  </li>
                  <li>
                    <Link className="category-link" to="/company/faq">
                      FAQs
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/careers/programs">
                      Internship Programs
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/community/handbook">
                      Handbook
                    </Link>
                  </li>
                  <li>
                    <a
                      className="category-link"
                      href="https://badges.layer5.io/"
                    >
                      Recognition Program
                    </a>
                  </li>
                </ul>
              </div>
              <div className="footer-sections odd-col">
                <h3 className="section-title">
                  <Link
                    className="title-link"
                    to="/cloud-native-management/solutions"
                  >
                    SOLUTIONS
                  </Link>
                </h3>
                <ul className="section-categories">
                  <li>
                    <Link
                      className="category-link"
                      to="/solutions/developer-defined-infrastructure"
                    >
                      Developer-defined Infrastructure
                      {/* <span className="new-label">NEW</span> */}
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="category-link"
                      to="/solutions/cloud-native-deployments-by-diagram"
                    >
                      Cloud Native Deployments by Diagram
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="category-link"
                      to="/solutions/kubernetes-multi-cluster-operation"
                    >
                      Kubernetes Multi-cluster Operation
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="category-link"
                      to="/cloud-native-management/kanvas/collaborate"
                    >
                      Collaborative GitOps
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/solutions/gitops">
                      GitOps with Cloud Native Insights
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="category-link"
                      to="/solutions/devrel-platform-for-kubernetes-and-cloud-native-content"
                    >
                      Kubernetes & Cloud Native DevRel
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="footer-sections even-col">
                <h3 className="section-title">
                  <Link className="title-link" to="/company/about">
                    COMPANY
                  </Link>
                </h3>
                <ul className="section-categories">
                  <li>
                    <Link className="category-link" to="/company/news">
                      News
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/company/brand">
                      Brand
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/pricing">
                      Pricing
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/careers">
                      Careers
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/partners">
                      Partners
                    </Link>
                  </li>
                  <li>
                    <Link className="category-link" to="/company/contact">
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>
            </Row>
            <Row className="subscribe">
              {status === "success" ? (
                <MarketingStatus status={status} message={message} />
              ) : (
                <form name="contactform" method="post" onSubmit={handleSubmit}>
                  <div>
                    <label htmlFor="mce-EMAIL-2">
                      Subscribe to our Newsletter
                    </label>
                    <input
                      className="inputrow subscribe-email"
                      type="email"
                      placeholder="Email Address"
                      name="EMAIL"
                      id="mce-EMAIL-2"
                      onInvalid={handleRequiredEmailInvalid}
                      onInput={clearCustomValidity}
                      required
                    />
                    <MarketingHoneypot />
                    <Button
                      $secondary
                      type="submit"
                      title="Subscribe"
                      aria-label="Subscribe"
                      id="mc-embedded-subscribe-2"
                      disabled={status === "submitting"}
                    />
                    <MarketingStatus status={status} message={message} />
                  </div>
                </form>
              )}
            </Row>
          </Col>
        </Row>
        <Row>
          <div className="footer-bottom">
            <p className="copyright-text">
              {currentYear} Copyright ©Layer5, Inc | All Rights Reserved
            </p>

            <ul className="misc-links">
              <li className="edit-page">
                <a
                  href={getUrl(location.pathname)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Edit This Page
                </a>
              </li>
              <li>
                <a
                  className="status-link"
                  href="https://layer5.statuspage.io"
                  target="_blank"
                  rel="noreferrer"
                >
                  Layer5 Cloud Status <span className="pulse-icon"></span>
                </a>
              </li>
            </ul>
            <ul className="policies">
              <li>
                <a href="/company/legal/privacy">Privacy</a>
              </li>
              <li>
                <a href="/company/legal/terms-of-service">Terms</a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new Event("open-cookie-settings"))
                  }
                >
                  Cookie Settings
                </button>
              </li>
            </ul>
          </div>
        </Row>
      </Container>
    </FooterWrapper>
  );
};

export default Footer;
