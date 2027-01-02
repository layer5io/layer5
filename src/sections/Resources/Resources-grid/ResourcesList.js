import React, { useEffect, useRef } from "react";

// Components
import ResourcesGrid from "./index";
import DataWrapper from "./DataWrapper";
import { options } from "./options";
import useDataList from "../../../utils/usedataList";
import { matchesProduct } from "../../../utils/resource-products";

const ResourcesList = (props) => {
  const { searchQuery, setSearchQuery } = props;
  const { queryResults, searchData, searchByText, isLoading } = useDataList(
    props.allResources.allMdx.nodes,
    setSearchQuery,
    searchQuery,
    ["frontmatter", "title"],
    "id",
  );

  const searchRestored = useRef(false);

  // Keep the search text in sync with the URL after in-app navigations
  // (e.g. picking "Case Studies" from the menu while on /resources).
  const locationKey = props.location?.key;
  const locationSearch = props.location?.search;
  const isFirstLocation = useRef(true);
  useEffect(() => {
    if (isFirstLocation.current) {
      isFirstLocation.current = false;
      return;
    }
    searchByText(new URLSearchParams(locationSearch).get("q") || "");
  }, [locationKey, locationSearch]);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).get("q")) {
      searchRestored.current = true;
    }
  }, []);

  useEffect(() => {
    if (isLoading || searchRestored.current) return;
    searchRestored.current = true;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) searchByText(q);
  }, [isLoading]);

  useEffect(() => {
    if (!searchRestored.current) return;
    const params = new URLSearchParams(window.location.search);
    if (!searchQuery.trim() && !params.has("q")) return;
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    else params.delete("q");
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, [searchQuery]);

  let data = [];
  let all = [];
  //arrays to store filtered list of resources based on individual filters
  let typeData = [];
  let productData = [];
  let techData = [];
  let meshData = [];
  let result = [];

  //arrays storing the options selected to filter
  let types = [];
  let products = [];
  let tech = [];
  let mesh = [];

  const optionData = React.useMemo(() => options);
  let typeOptions = optionData.filter((data) => data.category === "Type");
  let productOptions = optionData.filter((data) => data.category === "Product");
  let techOptions = optionData.filter((data) => data.category === "Technology");
  let meshOptions = optionData.filter(
    (data) => data.category === "Service Mesh",
  );

  //mapping all filters to separate individual category filters
  props.resource.map((type) => {
    typeOptions[0].subdata.map((x) => {
      if (type === x.value) {
        types.push(type);
      }
    });
    productOptions[0].subdata.map((x) => {
      if (type === x.value) {
        products.push(type);
      }
    });
    techOptions[0].subdata.map((x) => {
      if (type === x.value) {
        tech.push(type);
      }
    });
    meshOptions[0].subdata.map((x) => {
      if (type === x.value) {
        mesh.push(type);
      }
    });
  });

  let totalTypes = types.length;
  let totalProducts = products.length;
  let totalTech = tech.length;
  let totalMesh = mesh.length;

  if (props.resource.length > 0) {
    queryResults.forEach((resources) => {
      all.push(resources);

      types.map((type) => {
        if (resources.frontmatter.type === type) {
          typeData.push(resources);
        }
      });

      if (
        totalProducts > 0 &&
        matchesProduct(resources.frontmatter.product, products)
      ) {
        productData.push(resources);
      }

      tech.map((tech) => {
        if (resources.frontmatter.technology === tech) {
          techData.push(resources);
        }
      });

      mesh.map((mesh) => {
        if (resources.frontmatter.mesh === mesh) {
          meshData.push(resources);
        }
      });

      if (totalTypes === 0) typeData = all;
      if (totalProducts === 0) productData = all;
      if (totalTech === 0) techData = all;
      if (totalMesh === 0) meshData = all;

      ((result = [typeData, productData, techData, meshData]),
        (data = result.reduce((a, b) => a.filter((c) => b.includes(c)))));
    });
  } else {
    queryResults.forEach((resources) => {
      data.push(resources);
    });
  }

  return (
    <ResourcesGrid
      sortOptions={props.sortOptions}
      sortBy={props.sortBy}
      handleSortByChange={props.handleSortByChange}
      data={[...new Set(data)]}
      {...props}
      searchData={searchData}
      searchQuery={searchQuery}
    />
  );
};

export default DataWrapper(ResourcesList);
