import React, { useRef, useState } from "react";
import { withPrefix } from "gatsby";
import { MeetupStyle } from "./meetups.style";
import Card from "../../components/Card";
import { Col, Container, Row } from "../../reusecore/Layout";
import Pager from "../../components/pager";
import UpcomingEvents from "../../components/UpcomingEventCard";
import PageHeader from "../../reusecore/PageHeader";
import Button from "../../reusecore/Button";
import RssFeedIcon from "../../assets/images/socialIcons/rss-sign.svg";

const Meetups = ({ data, pageContext }) => {
  const [active, setActive] = useState("all");
  const [filters, setFilters] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const filtersRequested = useRef(false);

  const selectFilter = async (filter) => {
    setActive(filter);
    if (filtersRequested.current) return;

    filtersRequested.current = true;
    setLoadFailed(false);
    try {
      const response = await fetch(
        withPrefix("/community/events/filters.json"),
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setFilters(await response.json());
    } catch (error) {
      console.error("Failed to load event filters:", error);
      filtersRequested.current = false;
      setLoadFailed(true);
    }
  };

  const sortEvents = (nodes) => {
    return nodes
      .slice()
      .sort(
        (first, second) =>
          new Date(second.frontmatter.date.replace(/(st|nd|rd|th),/g, "")) -
          new Date(first.frontmatter.date.replace(/(st|nd|rd|th),/g, "")),
      );
  };

  const visibleEvents =
    active === "all" ? data.allCategories.nodes : filters?.[active].nodes;

  return (
    <MeetupStyle>
      <main>
        <PageHeader
          title="Events"
          path="Community/Events"
          img={RssFeedIcon}
          feedlink="/events/feed.xml"
        />
        <h2 className="event-subhead">Join Layer5 at these events</h2>
        <UpcomingEvents data={data.allUpcoming} />
        <Container>
          <div
            className="filterBtns"
            role="group"
            aria-label="Filter events by type"
          >
            <Button
              className={active === "all" ? "active" : ""}
              onClick={() => setActive("all")}
              title="All"
              aria-pressed={active === "all"}
            />
            <Button
              className={active === "events" ? "active" : ""}
              onClick={() => selectFilter("events")}
              title="Events"
              aria-pressed={active === "events"}
            />
            <Button
              className={active === "workshops" ? "active" : ""}
              onClick={() => selectFilter("workshops")}
              title="Workshops"
              aria-pressed={active === "workshops"}
            />
            <Button
              className={active === "meetups" ? "active" : ""}
              onClick={() => selectFilter("meetups")}
              title="MeetUps"
              aria-pressed={active === "meetups"}
            />
          </div>
          <div>
            <Row style={{ flexWrap: "wrap" }}>
              {visibleEvents ? (
                sortEvents(visibleEvents).map((event) => (
                  <Col $xs={12} $sm={6} $lg={4} key={event.id}>
                    <Card
                      frontmatter={event.frontmatter}
                      fields={event.fields}
                      fitContainer={true}
                    />
                  </Col>
                ))
              ) : (
                <Col $xs={12}>
                  <p role="status">
                    {loadFailed
                      ? "Unable to load events. Click a filter to try again."
                      : "Loading events..."}
                  </p>
                </Col>
              )}
            </Row>
          </div>
          {active === "all" && (
            <Pager pageContext={pageContext} text={"Events"} />
          )}
        </Container>
      </main>
    </MeetupStyle>
  );
};

export default Meetups;
