import React, { useEffect, useState } from "react";
import { CourseOverviewWrapper } from "./courseoverview.style";
import { Row, Col } from "../../../reusecore/Layout";
import Image from "../../../components/image";
import { Link } from "gatsby";

import { IoDocumentTextOutline } from "@react-icons/all-files/io5/IoDocumentTextOutline";
import { IoChevronBackOutline } from "@react-icons/all-files/io5/IoChevronBackOutline";
import Button from "../../../reusecore/Button";
import ChapterCard from "../../../components/Learn-Components/Chapter-Card";

import { SRLWrapper } from "simple-react-lightbox";
import DiscussCallout from "../../Discuss-Callout";
import SubscribeLearnPath from "../../subscribe/SubscribeLearnPath";
import BookmarkNotification from "../../../components/Learn-Components/BookmarkNotification";

const CourseOverview = ({ course, chapters, serviceMeshesList, children }) => {
  const [hasBookmark, setHasBookmark] = useState(false);
  const [bookmarkUrl, setBookmarkUrl] = useState("");
  const [showNotification, setShowNotification] = useState(true);
  const courseKey = course.fields.slug.split("/")[3];
  const serviceMeshImages = course.frontmatter.meshesYouLearn || [];
  const getChapterTitle = (chapter, chapterList) => {
    for (let i = 0; i < chapterList.length; i++) {
      if (chapterList[i].fields.chapter === chapter) return chapterList[i];
    }
  };

  const getAvailableServiceMeshes = () => {
    let serviceMeshes = [];
    serviceMeshesList.forEach((item) => {
      if (serviceMeshes.indexOf(item["fields"]["section"]) === -1)
        serviceMeshes.push(item["fields"]["section"]);
    });
    return serviceMeshes;
  };
  const availableServiceMeshes = getAvailableServiceMeshes();
  const findServiceMeshImage = (images, serviceMesh) => {
    return images.find((image) => image.name.toLowerCase() == serviceMesh);
  };
  const hasMeshImageData = (meshImage) => {
    const imagePath = meshImage?.imagepath;
    return Boolean(
      imagePath?.childImageSharp?.gatsbyImageData || imagePath?.publicURL,
    );
  };

  const availableServiceMeshesWithImages = availableServiceMeshes.filter(
    (serviceMesh) => {
      const meshImage = findServiceMeshImage(serviceMeshImages, serviceMesh);
      return hasMeshImageData(meshImage);
    },
  );

  const missingServiceMeshImages = availableServiceMeshes.filter(
    (serviceMesh) => {
      const meshImage = findServiceMeshImage(serviceMeshImages, serviceMesh);
      return !hasMeshImageData(meshImage);
    },
  );

  if (
    process.env.NODE_ENV === "development" &&
    missingServiceMeshImages.length > 0
  ) {
    console.warn(
      `[CourseOverview] Missing meshesYouLearn image data for: ${missingServiceMeshImages.join(", ")} (course: ${course.fields.slug}).`,
    );
  }

  const ServiceMeshesAvailable = ({ serviceMeshes }) =>
    serviceMeshes.map((sm, index) => {
      const meshImage = findServiceMeshImage(serviceMeshImages, sm);

      if (!hasMeshImageData(meshImage)) {
        return null;
      }

      return (
        <div className="service-mesh-courses" key={index}>
          <Image
            {...meshImage.imagepath}
            className="docker"
            alt={sm}
            fitContainer
          />
        </div>
      );
    });

  useEffect(() => {
    const bookmarkPath = localStorage.getItem(`bookmarkpath-${courseKey}`);
    if (bookmarkPath) {
      setHasBookmark(true);
      setBookmarkUrl(bookmarkPath);
    } else {
      // Reset so a previous course's Resume button does not linger when this
      // component stays mounted across courses.
      setHasBookmark(false);
      setBookmarkUrl("");
    }
  }, [courseKey]);

  return (
    <CourseOverviewWrapper>
      <div className="course-back-btn">
        <Link to={`/learn/learning-paths/${course.fields.learnpath}`}>
          <IoChevronBackOutline /> <h4>Learning Paths/Courses</h4>
        </Link>
      </div>
      <div
        style={{ backgroundColor: course.frontmatter.themeColor }}
        className="course-overview-hero"
      >
        <div className="course-info-content">
          <div className="course-hero-head">
            <h2>{course.frontmatter.courseTitle}</h2>
            <p>{course.frontmatter.description}</p>
          </div>
          <div className="content-info">
            {/* <div className="info">
              <IoVideocam /> <span>{course.frontmatter.videos} videos</span>
            </div> */}
            <div className="info">
              <IoDocumentTextOutline />{" "}
              <span>{course.frontmatter.toc.length} Chapters</span>
            </div>
          </div>
          <Button
            title={hasBookmark ? "Start Again" : "Get Started"}
            $url={
              getChapterTitle(course.frontmatter.toc[0], chapters)
                ? `/${getChapterTitle(course.frontmatter.toc[0], chapters).fields.slug}`
                : "#"
            }
          />
          {hasBookmark && (
            <Button
              className="start-again-button"
              $primary
              title="Resume"
              $url={bookmarkUrl}
            />
          )}
        </div>
        <div className="course-hero-head-image">
          <Image
            {...course.frontmatter.cardImage}
            alt={course.frontmatter.title}
          />
        </div>
      </div>
      <div className="content-section-container" id="toc">
        <Row className="content-section">
          <Col $md={12} $lg={12} $xl={7}>
            <h2 className="overview">Overview</h2>
            <SRLWrapper>{children}</SRLWrapper>
            <h2 className="course-toc">Table Of Contents</h2>
            {course.frontmatter.toc.map((item, index) => {
              const chapterNode = getChapterTitle(item, chapters);
              return (
                <Link
                  key={index}
                  to={chapterNode ? `/${chapterNode.fields.slug}` : "#"}
                  className="chapter-link"
                >
                  <ChapterCard chapterNum={index + 1} chapter={chapterNode} />
                </Link>
              );
            })}
          </Col>
          <Col $md={12} $lg={12} $xl={5}>
            <div className="service-meshes-you-can-learn">
              {console.log(
                "lenght of the service mesh array: ",
                availableServiceMeshes.length,
              )}
              {console.log("array: ", availableServiceMeshes)}
              {serviceMeshImages.length !== 0 &&
                availableServiceMeshesWithImages.length != 0 && (
                  <>
                    <h2>Technologies You Can Learn</h2>
                    <ServiceMeshesAvailable
                      serviceMeshes={availableServiceMeshesWithImages}
                    />
                  </>
                )}
            </div>
            {/* <div className="join-community_text-and_button">
              <h2>Contribute to Layer5</h2>
              <Button
                $secondary                title="Join The Community"
                $url="https://slack.layer5.io/"
                $external={true}
              />
            </div> */}
            <DiscussCallout />
            <SubscribeLearnPath />
          </Col>
        </Row>
      </div>
      <BookmarkNotification
        showNotification={showNotification}
        closeNotification={() => setShowNotification(false)}
      />
    </CourseOverviewWrapper>
  );
};

export default CourseOverview;
