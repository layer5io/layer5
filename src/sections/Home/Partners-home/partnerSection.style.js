import styled from "styled-components";
const PartnerItemWrapper = styled.section`
    padding: 2rem 0;
    margin: 0rem 0rem 5rem 0rem;
    overflow: hidden;
    .section-title{
        h4{
            color: ${props => props.theme.grey737373ToGrey4C4A4A};
            text-align: center;
            margin-top: .5rem;
            transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
    }
    .partner-image{
        margin-left:1.5rem;
        margin-right:1.5rem;
    }
    .partner-slider{
        width: 100%;
        overflow: hidden;
    }
    .partner-track{
        display: flex;
        align-items: center;
        width: max-content;
        animation: partner-marquee 35s linear infinite;
        will-change: transform;
    }
    @keyframes partner-marquee {
        0% {
            transform: translateX(0);
        }
        100% {
            transform: translateX(-50%);
        }
    }

    a.partner-card {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;

        &:hover
        {
            img{
                opacity: 1;
            }
        }

        #VMware:hover
        {
           filter:brightness(10%);
        }
    }
    img {
        width: 2rem;
        margin-left:0.5rem;
        margin-right:0.5rem;
        max-width: 100%;
        min-width: 7rem;
        height:auto;
        opacity: 0.7;
        max-height:100px;
        @media(max-width: 800px){
                min-width:5.5rem;
            }
    }
    @supports (-webkit-hyphens:none) { 
        img { 
            min-width: 8rem; 
          }
        @media only screen and (max-width: 992px) {
            img { 
                min-width: 5.625rem; 
            }
        }
    }
    .partner__block__inner {
        padding: 5px;
        margin: 0px;
        filter:  ${props => props.theme.invertColor};
        display: flex;
        align-items: center;
        transition: all 0.2s ease-in-out;
        height: 110px;
    }
    @media only screen and (max-width: 575px) {
        margin: 2rem auto;
    }
     /* @media only screen and (max-width: 768px) {
        .horizontal {
            padding: 2rem 4rem;
        }
     }
     @media only screen and (max-width: 575px) {
        .horizontal {
            padding: 3rem 6rem;
        }
     }
     @media only screen and (max-width: 380px) {
        .horizontal {
            padding: 2.5rem;
        }
     } */
`;

export default PartnerItemWrapper;
