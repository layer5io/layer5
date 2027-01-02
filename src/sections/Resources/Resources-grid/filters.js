import React, { useState } from "react";
import { HiOutlineChevronUp } from "@react-icons/all-files/hi/HiOutlineChevronUp";
import { HiOutlineChevronDown } from "@react-icons/all-files/hi/HiOutlineChevronDown";
import { IoClose } from "@react-icons/all-files/io5/IoClose";
import { FiFilter } from "@react-icons/all-files/fi/FiFilter";
import { options } from "./options";
import { graphql, useStaticQuery } from "gatsby";
import { countProducts } from "../../../utils/resource-products";
import SortBox from "./sortbox";

import ResourceNavigationWrapper from "./filters.style";
const Navigation = (props) => {
  const counting = useStaticQuery(graphql`
    query allFilters {
      type: allMdx(
        filter: {
          fields: {
            collection: { in: ["blog", "resources", "news", "events"] }
          }
          frontmatter: { published: { eq: true }, resource: { eq: true } }
        }
      ) {
        group(field: { frontmatter: { type: SELECT } }) {
          fieldValue
          totalCount
        }
      }
      product: allMdx(
        filter: {
          fields: {
            collection: { in: ["blog", "resources", "news", "events"] }
          }
          frontmatter: { published: { eq: true }, resource: { eq: true } }
        }
      ) {
        group(field: { frontmatter: { product: SELECT } }) {
          fieldValue
          totalCount
        }
      }
      technology: allMdx(
        filter: {
          fields: {
            collection: { in: ["blog", "resources", "news", "events"] }
          }
          frontmatter: { published: { eq: true }, resource: { eq: true } }
        }
      ) {
        group(field: { frontmatter: { technology: SELECT } }) {
          fieldValue
          totalCount
        }
      }
      mesh: allMdx(
        filter: {
          fields: {
            collection: { in: ["blog", "resources", "news", "events"] }
          }
          frontmatter: { published: { eq: true }, resource: { eq: true } }
        }
      ) {
        group(field: { frontmatter: { mesh: SELECT } }) {
          fieldValue
          totalCount
        }
      }
    }
  `);

  const [expandFilter, setExpandFilter] = useState(false);
  const [expandType, setExpandType] = useState(true);
  const [expandProduct, setExpandProduct] = useState(true);
  const [expandTech, setExpandTech] = useState(true);
  const [expandMesh, setExpandMesh] = useState(true);

  const data = React.useMemo(() => options);
  let typeOptions = data.filter((data) => data.category === "Type");
  const productCounts = React.useMemo(
    () => countProducts(counting.product.group),
    [counting.product.group],
  );
  const productOptions = data
    .find((group) => group.category === "Product")
    .subdata.filter((option) => productCounts.has(option.value));
  let techOptions = data.filter((data) => data.category === "Technology");
  let meshOptions = data.filter((data) => data.category === "Service Mesh");
  const types = counting.type.group;
  const technologies = [...new Set(counting.technology.group)];
  const meshes = counting.mesh.group;

  return (
    <ResourceNavigationWrapper>
      <div className="main-container">
        <div className="filter">
          <div className="heading">
            <div className="filter-menu-icon">
              <button
                type="button"
                className="filter-btn"
                aria-expanded={expandFilter}
                aria-controls={expandFilter ? "filters-boxes" : undefined}
                onClick={() => setExpandFilter(!expandFilter)}
              >
                {expandFilter ? (
                  <IoClose
                    className="filter-icon filter-close"
                    aria-hidden="true"
                  />
                ) : (
                  <FiFilter
                    className="filter-icon filter-open"
                    aria-hidden="true"
                  />
                )}
                <span>Filters</span>
              </button>
            </div>
            <p className="heading-name">
              <strong>Filters</strong>
              <button
                type="button"
                className={`clear-filters-btn ${props.resources.length === 0 ? "clear-disabled" : "clear-enabled"} desk-view`}
                onClick={props.clear}
                disabled={props.resources.length === 0}
              >
                Clear Filters
              </button>
              {expandFilter && (
                <button
                  type="button"
                  className={`clear-filters-btn ${props.resources.length === 0 ? "clear-disabled" : "clear-enabled"} mob-view`}
                  onClick={props.clear}
                  disabled={props.resources.length === 0}
                >
                  Clear Filters
                </button>
              )}
            </p>
          </div>

          <div
            className="filters-boxes"
            id={expandFilter ? "filters-boxes" : undefined}
          >
            <button
              type="button"
              className="toggle-btn"
              aria-expanded={expandType}
              aria-controls="filter-type-list"
              onClick={() => setExpandType(!expandType)}
            >
              <span>
                <strong>Type</strong>
              </span>
              {expandType ? (
                <HiOutlineChevronUp className="menu-icon" aria-hidden="true" />
              ) : (
                <HiOutlineChevronDown
                  className="menu-icon"
                  aria-hidden="true"
                />
              )}
            </button>
            <div className="list">
              <ul
                id="filter-type-list"
                className={`ul ${expandType ? "ul-open" : ""}`}
              >
                {typeOptions[0].subdata.map((x) => (
                  <li key={x.id}>
                    <label>
                      {types &&
                        types.map(
                          (type) =>
                            type.fieldValue === x.value && (
                              <>
                                <input
                                  type="checkbox"
                                  value={x.value}
                                  checked={props.resources.includes(x.value)}
                                  onChange={props.handleChange}
                                />
                                <span> {x.label}</span>
                                <span key={x.id} className="total">
                                  ({type.totalCount})
                                </span>
                              </>
                            ),
                        )}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              className="toggle-btn"
              aria-expanded={expandProduct}
              aria-controls="filter-product-list"
              onClick={() => setExpandProduct(!expandProduct)}
            >
              <span>
                <strong>Product</strong>
              </span>
              {expandProduct ? (
                <HiOutlineChevronUp className="menu-icon" aria-hidden="true" />
              ) : (
                <HiOutlineChevronDown
                  className="menu-icon"
                  aria-hidden="true"
                />
              )}
            </button>
            <div className="list">
              <ul
                id="filter-product-list"
                className={`ul ${expandProduct ? "ul-open" : ""}`}
              >
                {productOptions.map(({ id, value, label }) => (
                  <li key={id}>
                    <label>
                      <input
                        type="checkbox"
                        value={value}
                        checked={props.resources.includes(value)}
                        onChange={props.handleChange}
                      />
                      <span> {label}</span>
                      <span className="total">
                        ({productCounts.get(value)})
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              className="toggle-btn"
              aria-expanded={expandTech}
              aria-controls="filter-tech-list"
              onClick={() => setExpandTech(!expandTech)}
            >
              <span>
                <strong>Technology</strong>
              </span>
              {expandTech ? (
                <HiOutlineChevronUp className="menu-icon" aria-hidden="true" />
              ) : (
                <HiOutlineChevronDown
                  className="menu-icon"
                  aria-hidden="true"
                />
              )}
            </button>
            <div className="list">
              <ul
                id="filter-tech-list"
                className={`ul ${expandTech ? "ul-open" : ""}`}
              >
                {techOptions[0].subdata.map((x) => (
                  <li key={x.id}>
                    <label>
                      {technologies &&
                        technologies.map(
                          (technology) =>
                            technology.fieldValue === x.value && (
                              <>
                                <input
                                  type="checkbox"
                                  value={x.value}
                                  checked={props.resources.includes(x.value)}
                                  onChange={props.handleChange}
                                />
                                <span> {x.label}</span>
                                <span key={x.id} className="total">
                                  ({technology.totalCount})
                                </span>
                              </>
                            ),
                        )}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              className="toggle-btn"
              aria-expanded={expandMesh}
              aria-controls="filter-mesh-list"
              onClick={() => setExpandMesh(!expandMesh)}
            >
              <span>
                <strong>Service Mesh</strong>
              </span>
              {expandMesh ? (
                <HiOutlineChevronUp className="menu-icon" aria-hidden="true" />
              ) : (
                <HiOutlineChevronDown
                  className="menu-icon"
                  aria-hidden="true"
                />
              )}
            </button>
            <div className="list">
              <ul
                id="filter-mesh-list"
                className={`ul ${expandMesh ? "ul-open" : ""}`}
              >
                {meshOptions[0].subdata.map((x) => (
                  <li key={x.id}>
                    <label>
                      {meshes &&
                        meshes.map(
                          (mesh) =>
                            mesh.fieldValue === x.value && (
                              <>
                                <input
                                  type="checkbox"
                                  value={x.value}
                                  checked={props.resources.includes(x.value)}
                                  onChange={props.handleChange}
                                />
                                <span> {x.label}</span>
                                <span key={x.id} className="total">
                                  ({mesh.totalCount})
                                </span>
                              </>
                            ),
                        )}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="sort-by">
          <SortBox
            id="resource-sort-small"
            value={props.sortBy}
            onChange={props.handleSortByChange}
            options={props.sortOptions}
          />
        </div>
      </div>
    </ResourceNavigationWrapper>
  );
};

export default Navigation;
