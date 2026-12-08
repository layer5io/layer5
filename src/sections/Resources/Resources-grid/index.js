import React, { useState } from "react";
import Card from "../../../components/Card";
import { Row, Col } from "../../../reusecore/Layout";
import Pagination from "./paginate";
import SearchBox from "../../../reusecore/Search";
import SortBox from "./sortbox";
import EmptyResources from "../Resources-error/emptyStateTemplate";

import { ResourcePageWrapper } from "./resourceGrid.style";

const sortOptions = [
  { value: "recent", label: "Recent" },
  { value: "az", label: "A-Z" },
  { value: "za", label: "Z-A" },
];
const ResourceGrid = (props) => {
  const [sortBy, setSortBy] = useState("recent");
  const handleSortByChange = (value) => {
    setSortBy(value);
    props.setCurrentPage(1);
  };
  const sortedData = [...props.data].sort((a, b) => {
    const titleA = a.frontmatter?.title ?? "";
    const titleB = b.frontmatter?.title ?? "";
    const dateA = new Date(a.frontmatter?.date).getTime() || 0;
    const dateB = new Date(b.frontmatter?.date).getTime() || 0;
    if (sortBy === "az") return titleA.localeCompare(titleB);
    if (sortBy === "za") return titleB.localeCompare(titleA);
    return dateB - dateA;
  });

  // Get current posts
  const indexOfLastPost = props.currentPage * props.postsPerPage;
  const indexOfFirstPost = indexOfLastPost - props.postsPerPage;
  const searchedResource =
    props.postsPerPage > 0
      ? sortedData.slice(indexOfFirstPost, indexOfLastPost)
      : sortedData;

  const paginate = (pageNumber) => {
    props.setCurrentPage(pageNumber);
    window.scrollTo({
      top: 200,
      left: 100,
      behavior: "smooth",
    });
  };

  return (
    <ResourcePageWrapper>
      <div className="resource-grid-wrapper">
        <div className="search">
          <div className="sort-by">
            <SortBox
              id="resource-sort"
              value={sortBy}
              onChange={handleSortByChange}
              options={sortOptions}
            />
          </div>
          <div className="searchBox">
            <SearchBox
              searchQuery={props.searchQuery}
              searchData={props.searchData}
              paginate={paginate}
              currentPage={props.currentPage}
              focusSearch={true}
              ariaLabel="Search resources"
              id="resource-search"
              name="resource-search"
            />
          </div>
        </div>
        <Row
          style={{
            flexWrap: "wrap",
          }}
        >
          {props.data.length < 1 && (
            <EmptyResources
              errorMessage={"No matching resources"}
              errorSubtitle={
                "Try removing one or more filters to broaden your results."
              }
            />
          )}

          {searchedResource.map(({ id, frontmatter, fields }) => {
            // Keep date out of Card props so the ISO sort timestamp is not rendered on cards
            const cardFrontmatter = { ...frontmatter };
            delete cardFrontmatter.date;
            return (
              <Col key={id} $xs={12} $sm={6} $xl={4}>
                <Card
                  frontmatter={cardFrontmatter}
                  fields={fields}
                  fitContainer={
                    cardFrontmatter.type === "Article" ||
                    cardFrontmatter.type === "Comparison"
                  }
                />
              </Col>
            );
          })}
        </Row>
      </div>
      {searchedResource.length > 0 && (
        <Pagination
          postsPerPage={props.postsPerPage}
          totalPosts={props.data.length}
          currentPage={props.currentPage}
          paginate={paginate}
        />
      )}
    </ResourcePageWrapper>
  );
};

export default ResourceGrid;
