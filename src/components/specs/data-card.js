import React from "react";
import styled from "styled-components";
import { Col, Row } from "../../reusecore/Layout";
import List_Icon from "../../assets/images/app/tick.svg";

const DataCardWrapper = styled.div`
  background: ${(props) => props.theme.grey222222ToWhite};
  border-radius: 10px;
  color: ${(props) => props.theme.text};
  padding: 2rem;
  transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
  @media (max-width: 62rem) {
    padding: 1.5rem;
  }

  .data-card-row {
    flex-wrap: wrap;
  }

  ul {
    list-style: none;
    padding: 0;
  }
  .col-1 li {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1.5rem;
    img {
      flex-shrink: 0;
    }
    h5 {
      margin: 0;
      font-weight: 600;
      transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
  }

  .col-2 li {
    h3 {
      color: ${(props) => props.theme.secondaryColor};
      font-weight: 700;
    }
    p {
      font-size: 16px;
    }
  }
`;

const DataCard = () => {
  return (
    <DataCardWrapper>
      <Row className="data-card-row" $Vcenter>
        <Col className="col-1" $xs={12} $lg={6}>
          <ul>
            <li>
              <img src={List_Icon} alt="" aria-hidden="true" loading="lazy" />
              <h5>Extensive library of integrations</h5>
            </li>
            <li>
              <img src={List_Icon} alt="" aria-hidden="true" loading="lazy" />
              <h5>Infrastructure orchestration</h5>
            </li>
            <li>
              <img src={List_Icon} alt="" aria-hidden="true" loading="lazy" />
              <h5>Multi-player editing</h5>
            </li>
          </ul>
        </Col>
        <Col className="col-1" $xs={12} $lg={6}>
          <ul>
            <li>
              <img src={List_Icon} alt="" aria-hidden="true" loading="lazy" />
              <h5>Ready-to-use templates</h5>
            </li>
            <li>
              <img src={List_Icon} alt="" aria-hidden="true" loading="lazy" />
              <h5>Visual drag & drop</h5>
            </li>
            <li>
              <img src={List_Icon} alt="" aria-hidden="true" loading="lazy" />
              <h5>Operate with No Code</h5>
            </li>
          </ul>
        </Col>
      </Row>
    </DataCardWrapper>
  );
};

export default DataCard;
