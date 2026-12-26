import React, { useState, useEffect, useRef } from "react";
import { Link, useStaticQuery, graphql } from "gatsby";
import { HoneycombGrid, IntegrationSlider } from "./Integration.style";
import "slick-carousel/slick/slick.css";
import "../../../assets/css/slick-theme-lite.css";
import useDataList from "../../../utils/usedataList";
import { integrationTitleField, integrationDocumentId } from "./integration-search-fields";
import SearchBox from "../../../reusecore/Search";
import EmptyResources from "../../Resources/Resources-error/emptyStateTemplate";
import { Honeycomb, Hexagon } from "./Honeycomb/Honeycomb";
import { useStyledDarkMode } from "../../../theme/app/useStyledDarkMode";

// Integration slugs (the last segment of fields.slug, derived from the
// permalink or title) whose color logo is too dark for the dark theme, so the
// grid shows their darkModeIntegrationIcon instead.
const DARK_MODE_LOGO_SLUGS = new Set([
  "actions-runner-controller-arc",
  "aerospike-kubernetes-operator",
  "awx-operator",
  "chaosblade",
  "cloudnativepg",
  "contrail-analytics",
  "cortex",
  "dapr",
  "github-actions-runner-operator",
  "github-actions-runners",
  "helm-controller",
  "intel-device-plugins-operator",
  "kommander",
  "kong-api-gateway",
  "kong-mesh",
  "kubevela",
  "kuma",
  "skooner",
  "vela-workflow",
  "victoria-metrics-k8s-stack",
  "containerd",
  "tuf",
  "tikv-operator",
  "ngrok-operator",
  "kube-rs",
  "kubeform-provider-aws",
  "wordpress-operator",
  "scheduler-plugins",
  "aws-node-termination-handler",
  "aws-target-group-binding",
  "aws-vpc-cni",
  "rustrial-aws-eks-iam-auth-controller",
  "aws-opensearch-service",
  "aws-simple-queuing-service",
  "aws-systems-manager",
]);

const getIntegrationSlug = (slugPath) =>
  slugPath.split("/").filter(Boolean).pop();

const IntegrationsGrid = ({ category, count }) => {
  const data = useStaticQuery(graphql`
    query {
      allMdx(
        filter: {
          fields: { collection: { eq: "integrations" } }
          frontmatter: { published: { eq: true } }
        }
      ) {
        nodes {
          frontmatter {
            title
            status
            category
            integrationIcon {
              extension
              publicURL
            }
            darkModeIntegrationIcon {
              extension
              publicURL
            }
          }
          fields {
            slug
          }
        }
      }
    }
  `);

  const settings = {
    initialSlide: 0,
    variableWidth: true,
    infinite: false,
    slidesToShow: 5.25,
    swipeToSlide: true,
    slidesToScroll: 1,
    // useTransform: false,

    responsive: [
      {
        breakpoint: 900,
        settings: {
          initialSlide: 0,
          infinite: false,
          arrows: true,
          slidesToShow: 3,
        },
      },
      {
        breakpoint: 500,
        settings: {
          initialSlide: 0,
          arrows: true,
          infinite: false,
          slidesToShow: 1.5,
        },
      },
    ],
  };

  const [searchQuery, setSearchQuery] = useState("");
  // Titles can repeat across integrations, so use the unique slug as the
  // search document ID. Matching still uses frontmatter.title.
  const { queryResults, searchData } = useDataList(
    data.allMdx.nodes,
    setSearchQuery,
    searchQuery,
    integrationTitleField,
    integrationDocumentId,
  );
  const [activeIntegrationList, setIntegrationList] = useState([]);
  const [hideFilter, setHideFilter] = useState(false);
  const allIntegrations = useRef(data.allMdx.nodes);
  const { isDark } = useStyledDarkMode();

  // fetch all the category names from activeIntegrationList and remove the duplicate category names
  const categoryNames = allIntegrations.current.reduce(
    (initCategory, integration) => {
      if (!initCategory.includes(integration.frontmatter.category)) {
        initCategory.push(integration.frontmatter.category);
      }
      return initCategory;
    },
    [],
  );

  const categoryCount = (categoryName) => {
    return allIntegrations.current.reduce((count, integration) => {
      if (integration.frontmatter.category === categoryName) {
        count += 1;
      }
      return count;
    }, 0);
  };

  let [categoryNameList, setcategoryNameList] = useState([
    {
      id: -1,
      name: "All",
      isSelected: false,
      count: allIntegrations.current.length,
    },
    ...categoryNames.map((categoryName) => {
      return {
        id: categoryName,
        name: categoryName,
        isSelected: false,
        count: categoryCount(categoryName),
      };
    }),
  ]);

  useEffect(() => setCategory(), []);

  useEffect(() => {
    if (queryResults) {
      setIntegrationList([...queryResults]);
    }
    if (searchQuery.length == 0) {
      clearFilter();
    }
  }, [queryResults]);

  const clearFilter = () => {
    let tempCategoryList = [...categoryNameList];
    const selectedCategory = category ?? "All";
    tempCategoryList.forEach((item) => {
      if (item.name != selectedCategory) {
        item.isSelected = false;
      } else {
        item.isSelected = true;
      }
    });
    setcategoryNameList([...tempCategoryList]);
    setIntegrationCollection(tempCategoryList);
  };

  const setCategory = () => {
    let tempCategoryList = [...categoryNameList];
    if (category !== undefined) {
      tempCategoryList.forEach((item) => {
        if (item.name === category) {
          item.isSelected = true;
        }
      });
    } else {
      tempCategoryList[0].isSelected = true;
    }
    setcategoryNameList([...tempCategoryList]);
    setIntegrationCollection(tempCategoryList);
  };

  const setFilter = (event) => {
    let count = 0;
    let tempCategoryList = [...categoryNameList];
    let selectedCategory = event.target.innerHTML.includes("&amp;")
      ? event.target.innerHTML.replace("&amp;", "&")
      : event.target.innerHTML;
    selectedCategory = selectedCategory.split("(")[0].trim();

    if (selectedCategory === "All") {
      tempCategoryList.forEach((item) => {
        if (item.isSelected & (item.name != "All")) {
          item.isSelected = false;
        }
      });
    }

    tempCategoryList.forEach((item) => {
      if (item.name == selectedCategory) {
        item.isSelected = !item.isSelected;
      }
      if (item.isSelected && item.name != "All") {
        count++;
      }
    });

    if (count === 0) {
      tempCategoryList[0].isSelected = true;
    } else {
      tempCategoryList[0].isSelected = false;
    }

    setcategoryNameList([...tempCategoryList]);
    setIntegrationCollection(tempCategoryList);
  };

  // Mobile dropdown: picking a category shows only that category.
  const selectCategory = (categoryName) => {
    const tempCategoryList = categoryNameList.map((item) => ({
      ...item,
      isSelected: item.name === categoryName,
    }));
    setcategoryNameList([...tempCategoryList]);
    setIntegrationCollection(tempCategoryList);
  };

  // Desktop chips allow several categories; name that state instead of hiding it.
  const selectedCategories = categoryNameList.filter((item) => item.isSelected);

  // Filter from the list just built, not from state that has not updated yet.
  const setIntegrationCollection = (categoryList) => {
    if (categoryList[0].isSelected) {
      setIntegrationList([...data.allMdx.nodes]);
      return;
    }
    let tempIntegrationCollection = [];
    categoryList.forEach((item) => {
      if (item.isSelected) {
        data.allMdx.nodes.forEach((integration) => {
          if (integration.frontmatter.category == item.name) {
            tempIntegrationCollection = [
              ...tempIntegrationCollection,
              integration,
            ];
          }
        });
      }
    });
    setIntegrationList([...tempIntegrationCollection]);
  };

  return (
    <HoneycombGrid isDark={isDark}>
      <section className="heading">
        <h1>
          {Math.ceil(data.allMdx.nodes.length / 10) * 10}+ Built-In Integrations
        </h1>
        <h2>Support for your Cloud Native Infrastructure and Apps</h2>
      </section>
      <SearchBox
        searchQuery={searchQuery}
        searchData={searchData}
        hideFilter={hideFilter}
        setHideFilter={setHideFilter}
        classnames={["integration-search"]}
        focusSearch={false}
        ariaLabel="Search integrations"
        id="integration-search"
        name="integration-search"
      />

      <section style={{ margin: "0 2.6rem" }}>
        <IntegrationSlider {...settings} className="category-slider">
          {!hideFilter &&
            categoryNameList.map((item) => {
              return (
                <p
                  key={item.id}
                  className={item.isSelected ? "items selected" : "items"}
                  onClick={setFilter}
                >
                  {`${item.name} (${item.count})`}
                </p>
              );
            })}
        </IntegrationSlider>
        {!hideFilter && (
          <div className="category-dropdown">
            <label htmlFor="integration-category">Category</label>
            <select
              id="integration-category"
              value={
                selectedCategories.length === 1
                  ? selectedCategories[0].name
                  : ""
              }
              onChange={(event) => selectCategory(event.target.value)}
            >
              {selectedCategories.length > 1 && (
                <option value="" disabled>
                  {`Multiple (${selectedCategories.length})`}
                </option>
              )}
              {categoryNameList.map((item) => (
                <option key={item.id} value={item.name}>
                  {`${item.name} (${item.count})`}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {searchQuery.length > 0 && queryResults.length < 1 ? (
        <EmptyResources
          errorMessage={"No matching integrations"}
          errorSubtitle={"Try searching again."}
        />
      ) : (
        <Honeycomb
          items={
            count == "All"
              ? activeIntegrationList
              : activeIntegrationList.slice(0, count)
          }
          renderItem={(item) => {
            const status =
              item.frontmatter.status === "InProgress" ? true : false;
            // Listed integrations use their dark-mode icon in the dark theme
            // when they have one; every other logo keeps its original colors.
            const darkModeIconURL =
              item.frontmatter.darkModeIntegrationIcon?.publicURL;
            const iconSrc =
              isDark &&
              darkModeIconURL &&
              DARK_MODE_LOGO_SLUGS.has(getIntegrationSlug(item.fields.slug))
                ? darkModeIconURL
                : item.frontmatter.integrationIcon?.publicURL;
            if (status) {
              return (
                <Hexagon
                  className="container-inactive"
                  style={{ background: isDark ? "#A0AAAA" : "#EEEEEE" }}
                >
                  <span className="integration-container">
                    <img
                      className="integration-icon"
                      src={iconSrc}
                      alt={item.frontmatter.title}
                      height={70}
                      width={70}
                      loading="lazy"
                    />
                    <div className="integration-content">
                      <div className="title" style={{ marginBottom: 0 }}>
                        {item.frontmatter.title}
                      </div>
                    </div>
                  </span>
                </Hexagon>
              );
            } else {
              return (
                <Link
                  to={`/cloud-native-management/meshery${item.fields.slug}`}
                >
                  <Hexagon className="container-active">
                    <span className="integration-container">
                      <img
                        className="integration-icon"
                        src={iconSrc}
                        alt={item.frontmatter.title}
                        height={70}
                        width={70}
                        loading="lazy"
                      />
                      <div className="integration-content">
                        <div className="title">{item.frontmatter.title}</div>
                      </div>
                    </span>
                  </Hexagon>
                </Link>
              );
            }
          }}
        />
      )}
    </HoneycombGrid>
  );
};

export default IntegrationsGrid;
