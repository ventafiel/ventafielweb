import * as React from "react";
import { styled, alpha } from "@mui/material/styles";
import Button from "@mui/material/Button";
import type { MenuProps } from "@mui/material/Menu";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

const StyledMenu = styled((props: MenuProps) => (
    <Menu
        elevation={0}
        anchorOrigin={{
            vertical: "bottom",
            horizontal: "right",
        }}
        transformOrigin={{
            vertical: "top",
            horizontal: "right",
        }}
        {...props}
    />
))(({ theme }) => ({
    "& .MuiPaper-root": {
        borderRadius: 6,
        marginTop: theme.spacing(1),
        minWidth: 180,
        color: theme.palette.text.primary,
        boxShadow:
            "rgb(255, 255, 255) 0px 0px 0px 0px, rgba(0, 0, 0, 0.05) 0px 0px 0px 1px, rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.05) 0px 4px 6px -2px",
        "& .MuiMenu-list": {
            padding: "4px 0",
        },
        "& .MuiMenuItem-root": {
            "&:active": {
                backgroundColor: alpha(
                    theme.palette.primary.main,
                    theme.palette.action.selectedOpacity
                ),
            },
        },
    },
}));

interface DropdownMenuProps {
    label: string;
    options: { label: string; value: string }[];
    onSelect: (value: string) => void;
    isContained?: boolean;
}

const DropdownMenu: React.FC<DropdownMenuProps> = ({ label, options, onSelect, isContained = true }) => {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const [selectedOption, setSelectedOption] = React.useState(label);

    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = (option?: { label: string; value: string }) => {
        setAnchorEl(null);

        if (option) {
            setSelectedOption(option.label);
            onSelect(option.value);
        }
    };

    return (
        <div>
            <Button
                variant={isContained ? "contained" : "tonal"}
                disableElevation
                onClick={handleClick}
                endIcon={<KeyboardArrowDownIcon />}
            >
                {selectedOption}
            </Button>
            <StyledMenu anchorEl={anchorEl} open={open} onClose={() => handleClose()}>
                {options.map((option, index) => (
                    <MenuItem key={index} onClick={() => handleClose(option)}>
                        {option.label}
                    </MenuItem>
                ))}
            </StyledMenu>
        </div>
    );
};

export default DropdownMenu;
