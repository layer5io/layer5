import styled from "styled-components";

const SoSpecialWrapper = styled.div`    
    display:flex;
    flex-direction:column;
    justify-content: space-around;
    align-items:center;
    padding:0 3rem 2rem 3rem;
    Button:hover #special-cont{
        transform: translateY(-6px) scale(1.02);
        box-shadow: 0 8px 16px ${(props) => props.theme.green00D3A9ToBlackFour};
    }
    .slick-list .slick-track{
        width:5000px;
        display:flex;
        align-items:stretch;
    }
    .slick-list{
        padding: 16px 0 24px !important;
    }
    @media only screen and (max-width:600px){
        padding:1rem;
    }
    .special_carousel{
        width:65%;
        display:flex;
        flex-direction:column;
        margin-bottom: 3rem;
    }
    
    .slick-next{
        right: -2.5rem;
    }

    .slick-prev{
        left: -2.5rem;
    }

    @media screen and (max-width: 992px) {
        .slick-list{
            margin: 0;	
        }
    }

    .slick-arrow{
        width: 2rem;
        height: 3rem;
    }	
    .slick-arrow:before{	
        color: ${props => props.theme.primaryColor};
        font-size: 4.5rem;
        display: inline-block;
        height: 2rem;
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .slick-disabled {
        pointer-events:none;
    }
    .slick-arrow:hover:before{	
        color: ${props => props.theme.secondaryColor};
    }
    .slick-slider{
        .slick-inside-div{
            width:100%;
        }
    }
    .slick-slide{
        height:auto;
        margin:1rem 0;
        > div{
            height:100%;
            > a{
                display:block;
                width:100%;
                height:100%;
            }
        }    
    }
    
    .slick-prev:before{	
        content: "‹";
        line-height: 0;	
    }
    .slick-next:before{	
        content: "›";
        line-height: 0;
    }
    .slick-dots li button:before {
        font-size: 0.6rem;
        color: ${props => props.theme.secondaryColor};
    }
    .slick-dots li.slick-active button:before {
        opacity: 1;
        color: ${props => props.theme.secondaryColor};
    }
    
    .so-special-head{
        padding:2rem;
        text-align:center; 
        p{
            color:#5e5e5e;
            padding:2rem 0;
            font-size: 1.5rem;
        }
    }
    #special-cont{
        cursor: pointer;
        text-align:center;
        width:100%;
        height:100%;
        display:flex;
        flex-direction:column;
        border-radius:1rem;
        overflow: hidden;
        background-color: ${props => props.theme.grey212121ToWhite};
        box-shadow:0 2px ${(props) => props.theme.projectPageShadowsize} ${(props) => props.theme.green00D3A9ToBlackFour};
        color:${(props) => props.theme.text};
        transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1),
                    box-shadow 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    #special-cont_img{
        height:11.5rem;
        width:100%;
        flex-shrink:0;
        padding:0.75rem 0.75rem 0;
        overflow:hidden;
        border-radius: 1rem 1rem 0 0;
        display:flex;
        align-items:center;
        justify-content:center;
          .gatsby-image-wrapper{
              width:100%;
              height:100%;
              max-width:100%;
              max-height:100%;
          }
          .old-gatsby-image-wrapper{
              width:100%;
              /* !important overrides inline height: "auto" set on SVG wrappers in src/components/image.js so img max-height resolves against #special-cont_img */
              height:100% !important;
              max-width:100%;
              max-height:100%;
          }
          img{
            width: 100%;
            height: 100%;
            max-width: 100%;
            max-height: 100%;
            display: block;
            text-align: center;
            margin: auto;
            object-fit: contain;
            object-position: center;
            image-rendering: auto;
          }
    }
    .slick-dots{
        display:none;
    }
    #special-cont_content{
        flex:1;
        display:flex;
        align-items:center;
        justify-content:center;
        text-align: center;
        .special-cont_para{
            font-weight:bold;
            font-size:1rem;
            margin:0;
            padding:1rem;
        }
    }
    .special-cont_btn{
        background-color:${(props) => props.theme.body};
        color:black;
        width: 100%;
        max-width: 100%;
        height: 100%;
        min-height: 24.5rem;
        border:none;
        transition: 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
        &:hover{
            box-shadow: none;
        }
    }

    .so-special-foot{
        text-align:center;
        p{
            font-size: 1.25rem;
            font-weight: 300;
        }
        .so-special-foot-btn
        {
            color: black;
            margin:2rem;
            :hover{
                color: white;
                box-shadow: ${props => props.theme.whiteFourToBlackFour} 0px 2px 10px;
            }
        }
    }
    @media screen and (max-width: 1400px){
        .special_carousel{
            width:75%;
        }
    }
    @media screen and (max-width: 1024px){
        .special_carousel{
            width:80%;
        }
        .special-cont_img{
            width: 100%;
            max-height: 75%;
        }
        .special-cont_para{
            padding:1rem ;
        }
    }

    @media screen and (max-width: 850px){
        .special_carousel{
            width:100%;
        }
        .so-special-head{
            padding:1rem;
            text-align:center;  
        }
        .special-cont_para{
            padding:1rem 0;
            word-wrap:break-word;
        }
    }
    @media screen and (max-width: 671px){
        .special-cont_content{
            padding:0rem;
        }
    }
    @media screen and (max-width: 500px){
        .so-special-head{
            padding: 0.5rem 0;
        }   
    }
    @media screen and (max-width: 300px){
        .slick-slide{
            height:auto;
            margin:0;
        }
        .special-cont_btn{
            min-height:22rem;
        }
        #special-cont_img{
            height:10rem;
        }
        #special-cont_content{
            .special-cont_para
            {
                padding:0;
            }
        }
    }
`;
export default SoSpecialWrapper;
