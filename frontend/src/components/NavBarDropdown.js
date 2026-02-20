import React, { useState } from "react";

import { 
    Collapse,
    Dropdown,
    DropdownToggle,
    DropdownMenu,
    DropdownItem,
    NavItem,
    NavLink
} from "reactstrap";

import { BsChevronDown, BsChevronUp } from "react-icons/bs";

export default function NavBarDropdown({ items, isCollapsed }) {
    const [open, setOpen] = useState(false);

    return items.map(item => {

        if (typeof item === "function") {
            return item();
        }

        const [key, value] = Object.entries(item)[0];

        if (typeof value === "object") {
            if (!isCollapsed) {
                return(
                    <React.Fragment key={key}>
                        <NavItem
                            className="hoverable"
                            onClick={() => setOpen(!open)}
                        >
                            <h3>
                                {key}
                                {" "}
                                {open ? <BsChevronUp size={16} /> : <BsChevronDown size={16} />}
                            </h3>
                        </NavItem>
                        <Collapse 
                            isOpen={open}
                            className="row-collapsing"
                        >
                            {Object.entries(value).map(([href, title]) => (
                                <p className="m-0" key={href}>
                                    <NavLink href={href}>
                                        {title}
                                    </NavLink>
                                </p>
                            ))}
                        </Collapse>
                    </React.Fragment>
                );
            }

            return(
                <Dropdown
                    key={key}
                    nav 
                    inNavbar
                    isOpen={open}
                    toggle={() => setOpen(!open)}
                    onMouseOver={() => setOpen(true)}
                    onMouseLeave={() => setOpen(false)}
                >
                    <DropdownToggle 
                        nav 
                        tag="button" 
                        style={{ cursor: "default" }}
                    >
                        <p className="m-0">
                            {key}
                            {" "}
                            <BsChevronDown size={16} />
                        </p>
                    </DropdownToggle>
                    <DropdownMenu className="dropdown-menu-caretless">
                        {Object.entries(value).map(([href, title]) => (
                            <DropdownItem key={href} href={href}>
                                {title}
                            </DropdownItem>
                        ))}
                    </DropdownMenu>
                </Dropdown>
            );
        }

        return(
            <NavItem key={key}>
                <p className="m-0">
                    {(key === "" || key.length === 0) ? (
                        isCollapsed && value
                    ) : (
                        <NavLink href={key}>
                            {value}
                        </NavLink>
                    )}
                </p>
            </NavItem>
        );
    });
}