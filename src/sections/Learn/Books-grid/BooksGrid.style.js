import styled from "styled-components";
export const BooksPageWrapper = styled.div`

    .slick-list{
        text-align: center;
        padding: 6rem 2rem !important;
    }

    .slick-arrow{
        display: none !important;
    }
    h2.sub-heading {
        font-weight: 400;
        margin: -1.25rem auto 2rem;
    }
    .slick-slide{
        position: relative;
        filter: drop-shadow(0px 0px 8px gray) brightness(0.75);
        transition: filter 0.3s ease-in-out;
        .book_image{
            cursor: pointer;
        }
        .book_image:active{
            cursor: grabbing;
        }
        &:hover,
        &:focus-within{
            z-index: 2;
            filter: drop-shadow(0px 0px 12px rgba(0, 179, 159, 0.45)) brightness(1);
            .book_image{
                cursor: pointer;
                transform: scale(1.06);
            }
        }
    }

    .slick-current{
        display: inline-flex !important;
        z-index: 1;
        filter: none;
        justify-content: center;
        > div {
            display: inherit;
        }
        .book_image{
            z-index: 1;
            transform: scale(1.1);
        }
        &:hover,
        &:focus-within{
            z-index: 2;
            filter: drop-shadow(0px 0px 12px rgba(0, 179, 159, 0.45));
            .book_image{
                transform: scale(1.13);
            }
        }
    }

    .book_image{
        position: relative;
        width: 100% !important;
        max-width: 30rem;
        transition: transform 0.35s ease-in-out;
        a{
            cursor: pointer;
            position: absolute;
            top: 0px;
            left: 0;
            bottom: 0;
            right: 0;
            &:focus-visible{
                outline: 2px solid #00b39f;
                outline-offset: 4px;
            }
        }
    }

    @media (prefers-reduced-motion: reduce){
        .slick-slide,
        .book_image{
            transition: none;
        }
    }

    /* Same slide padding as the 1050px block, so cover spacing is consistent above 1050px. */
    .slick-slide > div{
        padding: 0 0.75rem;
    }

    .blog-slider_img{
        img{
            width: 100%;
            max-width: 30rem;
            height: inherit;
            max-height: 37.5rem;
            display: block;
            text-align: center;
            margin: auto;
        }
    }

    .slick-dots{
        bottom: -5rem;

        li{
            filter: brightness(0.6);
        }
        li, img{
            width: 5rem;
            height: 7rem;
        }

        .slick-active{
            filter: brightness(1);
        }

    }

    @media screen and (max-width: 1050px){
        .books_caraousel{
            margin-bottom: 4rem;
        }

        .slick-slide > div{
            padding: 0 0.75rem;
        }
        .book_image{
            width: 100% !important;
        }

        .blog-slider_img{
            img{
                width: 100%;
                max-height: 26rem;
            }
        }
    }

    @media screen and (max-width: 700px){
        .books_caraousel{
            margin-bottom: 4rem;
        }

        .book_image{
            width: 15rem !important;
        }

        .blog-slider_img{
            img{
                width: 15rem;
                max-height: 20rem;
            }
        }

        .slick-dots{
            li, img{
                width: 3.5rem;
                height: 5rem;
                
            }
        }
    }
        @media screen and (max-width: 550px){
        .slick-list{
            padding: 6rem 0 !important;
        }

        .slick-arrow{
            display: flex !important;
            align-items: center;
            justify-content: center;
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            z-index: 2;
            width: 2.5rem;
            height: 2.5rem;
            border-radius: 50%;
            background: rgba(0, 0, 0, 0.6);
            border: 1px solid #00b39f;
            cursor: pointer;
        }

        .slick-prev{
            left: 0.5rem;
        }

        .slick-next{
            right: 0.5rem;
        }

        .slick-prev::before,
        .slick-next::before{
            font-family: inherit;
            font-size: 1.5rem;
            line-height: 1;
            color: #fff;
            opacity: 1;
        }

        .slick-prev::before{
            content: "‹";
        }

        .slick-next::before{
            content: "›";
        }
    }    
`;
